// Load a public product page in a fresh, signed-out context. Only static
// resources are allowed. The offer comes from the offline dashboard run.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

export const shops = [
  {
    url: 'https://www.bose.com/p/headphones/bose-quietcomfort-headphones/QC-HEADPHONEARN.html',
    domain: 'bose.com', product: /QuietComfort.*Headphones/i, trim: 48, scroll: 78, zoom: 1.88,
    inset: 0, right: 36, bottom: 66,
    expected: /Spend \$300 or more, earn \$50 back\.\s+On Gold Card/,
  },
  {
    url: 'https://www.citizenwatch.com/us/en/product/NJ0150-56Z.html',
    domain: 'citizenwatch.com', product: /TSUYOSA/i, trim: 0, scroll: 0, zoom: 1.96,
    inset: 20, right: 22, bottom: 21,
    expected: /Spend \$275 or more, earn \$75 back\.\s+✓ Added to Platinum Card/,
  },
];

export async function captureReminder(page, shop, data, viewport, errors) {
  const { url, domain, product, trim, scroll, zoom, inset, right, bottom, expected } = shop;
  const width = viewport.width - 2 * inset;
  const height = Math.round(width * viewport.height / viewport.width);
  await page.setViewportSize({ ...viewport, height: viewport.height + trim });
  await page.route('**/*', route => {
    const r = route.request();
    const allowed = r.url() === url || ['image', 'stylesheet', 'font'].includes(r.resourceType());
    return allowed && r.method() === 'GET' && r.url().startsWith('https:') ? route.continue() : route.abort();
  });
  const response = await page.goto(url, { waitUntil: 'domcontentloaded' });
  assert.equal(response.status(), 200);
  assert.match(await page.title(), product);
  await page.waitForFunction(() => [...document.images].some(i =>
    i.complete && i.naturalWidth >= 400 && i.getBoundingClientRect().width >= 350 &&
    i.getBoundingClientRect().top < innerHeight));
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), scroll);
  // Ignore errors from the storefront's disabled scripts before injection.
  errors.length = 0;
  await page.clock.setFixedTime(new Date(data.catalogUpdatedAt));
  await page.evaluate(({ domain, entries }) => {
    const state = { headsUpEnabled: true, theme: 'dark', offerCatalog: { [domain]: entries } };
    window.chrome.storage = { local: { get(defaults, cb) { cb({ ...defaults, ...state }); } } };
  }, { domain, entries: data.offerCatalog[domain] });
  await page.evaluate(await readFile(new URL('../dist/chrome-web-store/merchant-notice.js', import.meta.url), 'utf8'));
  const notice = page.locator('#amex-merchant-notice');
  await notice.waitFor();
  await page.waitForFunction(() => getComputedStyle(document.querySelector('#amex-merchant-notice')).opacity === '1');
  assert.match(await notice.innerText(), /Amex Offer available/);
  assert.match(await notice.innerText(), expected);
  assert.equal(await notice.locator('.amn-add').count(), data.offerCatalog[domain][0].enrolled ? 0 : 1);
  // Enlarge the real UI in place for the store's half-size presentation.
  await notice.evaluate((el, { zoom, right, bottom }) => Object.assign(el.style, {
    scale: String(zoom), transformOrigin: 'bottom right', right: `${right}px`, bottom: `${bottom}px`,
  }), { zoom, right: inset + right, bottom: viewport.height - height + bottom });
  const box = await notice.boundingBox();
  assert.equal(Math.round(box.x + box.width), inset + width - right);
  assert.equal(Math.round(box.y + box.height), height + trim - bottom);
  const image = await page.screenshot({ clip: { x: inset, y: trim, width, height }, animations: 'disabled' });
  await notice.locator('.amn-x').click();
  await notice.locator('.amn-session').click();
  await notice.waitFor({ state: 'detached' });
  assert.equal(await page.evaluate(() => sessionStorage.getItem('amexHeadsUpDismissed')), domain);
  return image;
}
