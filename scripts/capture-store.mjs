// Run after build-store.mjs. Optional arguments: Playwright and Sharp module paths.
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { captureDashboard } from './capture-dashboard.mjs';
import { captureReminder, shops } from './capture-reminder.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.argv[2] || 'playwright');
const sharp = require(process.argv[3] || 'sharp');
const root = fileURLToPath(new URL('../', import.meta.url));
const out = path.join(root, 'dist/store-assets');
const gallery = path.join(out, 'gallery');
await mkdir(gallery, { recursive: true });
const viewport = { width: 1280, height: 608 };
const date = new Date('2026-12-15T14:30:00');
const art = await readFile(path.join(root, 'store/small-promo.svg'), 'utf8');
const defs = art.match(/<defs>[\s\S]*?<\/defs>/)[0];
const fan = `<svg viewBox="0 0 440 156">${defs}
  <use href="#goldCard" transform="translate(101 82) rotate(-8) scale(.475) translate(-160 -101)"/>
  <use href="#glassCard" transform="translate(339 82) rotate(8) scale(.475) translate(-160 -101)"/>
  <use href="#platinumCard" transform="translate(220 79) scale(.566) translate(-160 -101)"/>
</svg>`;
const platinum = `<svg viewBox="-2 -2 324 211">${defs}<use href="#platinumCard"/></svg>`;
const browser = await chromium.launch({ channel: 'msedge', headless: true });

async function withPage(fn, size = viewport, deviceScaleFactor = 2) {
  const page = await browser.newPage({ viewport: size, deviceScaleFactor, locale: 'en-US', serviceWorkers: 'block' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    const result = await fn(page, errors);
    assert.deepEqual(errors, []);
    return result;
  } finally {
    await page.close();
  }
}

async function popup(page, data) {
  await page.route(/^https?:/, route => route.abort());
  await page.clock.setFixedTime(new Date(data.catalogUpdatedAt));
  await page.addInitScript(data => {
    const changed = { addListener() {} };
    window.chrome = {
      storage: {
        onChanged: changed,
        local: {
          get(defaults, callback) {
            const result = { ...defaults, ...data };
            callback?.(result);
            return Promise.resolve(result);
          },
          set(next) { Object.assign(data, next); },
        },
      },
      runtime: { onMessage: changed, sendMessage(_msg, callback) { callback?.({}); } },
      tabs: {
        query: async () => [{ id: 1, url: 'https://global.americanexpress.com/' }],
        sendMessage(_id, _msg, callback) { callback?.({ enabled: true, running: false }); },
      },
    };
  }, { ...data, theme: 'light', headsUpEnabled: true });
  await page.goto(new URL('../dist/chrome-web-store/popup.html', import.meta.url).href);
  await page.locator('#hint').filter({ hasText: 'Connected to American Express' }).waitFor();
  assert.equal(await page.locator('#checkUpdate').count(), 0);
  assert.equal(await page.locator('#s-today').innerText(), '18');
  assert.equal(await page.locator('#perCard .item').count(), 3);
  for (const key of ['toggle', 'headsUpToggle']) assert(await page.locator('#' + key).isChecked());
  const grid = await page.locator('.grid').boundingBox();
  const controls = await page.screenshot({
    animations: 'disabled', clip: { x: 0, y: 0, width: 280, height: grid.y + grid.height + 12 },
  });
  await page.locator('#themeBtn').click();
  await page.locator('#searchToggle').click();
  await page.locator('#offerSearch').fill('Sony');
  assert.equal(await page.locator('.offer').count(), 2);
  assert.equal(await page.locator('.offer-tag.added').count(), 1);
  assert.equal(await page.locator('.offer-tag.eligible').count(), 1);
  for (const el of await page.locator('.offer-head').all()) await el.click();
  assert.match(await page.locator('.offer').first().innerText(), /Added to: Platinum Card/);
  assert.match(await page.locator('.offer').last().innerText(), /Available on: Blue Cash Everyday/);
  await page.locator('.offer-head').last().click();
  await page.mouse.move(0, 0);
  const top = await page.locator('#searchToggle').boundingBox();
  const bottom = await page.locator('#searchWrap').boundingBox();
  const search = await page.screenshot({
    clip: { x: 0, y: top.y - 12, width: 280, height: bottom.y + bottom.height - top.y + 24 },
  });
  return { controls, search };
}

// Reuse the Midnight illustrations and keep marketing copy outside the captured UI.
const style = `
  *{box-sizing:border-box}
  body{margin:0;color:#fff;font-family:'Segoe UI Variable Display','Segoe UI',sans-serif;
    background:radial-gradient(ellipse at 89% 18%,#174e89 0%,transparent 42%),
      linear-gradient(117deg,#06162e,#071d3b 64%,#05112a)}
  header{height:142px;display:flex;align-items:center;justify-content:space-between;padding:0 45px}
  header svg{width:244px;filter:drop-shadow(0 6px 10px #02133066)}
  h1{margin:0;font-weight:760;font-size:55px;line-height:1.09;letter-spacing:-1.65px}
  em{font-style:normal;color:#ffdc90}
  p{font-size:25px;color:#d9e7f9;line-height:1.35;margin:10px 0 0;letter-spacing:-.2px}
  footer{height:50px;display:flex;justify-content:space-between;align-items:center;
    padding:0 45px;font-size:17px;font-weight:500;letter-spacing:.15px;color:#c1d5ec}
  img{display:block;width:1280px}
  main{height:750px;display:grid;align-items:center;grid-template-columns:1fr 580px;gap:30px;padding:0 66px}
  main img{width:auto;max-width:100%;max-height:666px;justify-self:center;border-radius:24px;box-shadow:0 28px 66px #0006,0 0 0 2px #d9f0ff38}
  main svg{display:block;width:408px;margin:0 0 50px -18px;filter:drop-shadow(0 12px 18px #0005)}
  main h1{font-size:74px;letter-spacing:-2px;line-height:1.04}
  main p{font-size:29px;line-height:1.38;margin-top:26px;max-width:490px}
  main+footer{padding:0 66px}
`;

async function compose(page, name, image, title, caption, context, split = false) {
  const text = `<h1>${title}</h1><p>${caption}</p>`;
  const shot = `<img src="data:image/png;base64,${image.toString('base64')}">`;
  const layout = split ? `<main><div>${fan}${text}</div>${shot}</main>`
    : `<header><div>${text}</div>${fan}</header>${shot}`;
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>${style}</style>${layout}
    <footer><span>${context}</span><span>Independent extension by Tyler Buza &nbsp;·&nbsp; buza.dev</span></footer>`);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.evaluate(() => document.body.scrollHeight), 800);
  assert.equal(await page.evaluate(() => document.body.scrollWidth), 1280);
  if (!split) assert.equal(await page.locator('h1').evaluate(e => e.offsetHeight < 70), true);
  const info = await sharp(await page.screenshot()).resize(1280, 800).removeAlpha().png()
    .toFile(path.join(gallery, name + '.png'));
  assert.equal(info.channels, 3);
  console.log(name, info.width, info.height, 'RGB');
}

try {
  const { image, data } = await withPage(page => captureDashboard(page, platinum, date));
  const results = await Promise.allSettled([
    ...shops.map(shop => withPage((page, errors) => captureReminder(page, shop, data, viewport, errors))),
    withPage(page => popup(page, data), { width: 360, height: 1300 }, 3),
  ]);
  const [bose, citizen, { search, controls }] = results.map(result => {
    if (result.status === 'rejected') throw result.reason;
    return result.value;
  });
  await withPage(async page => {
    await compose(page, '01-auto-add', image, 'Auto-add offers <em>across your cards.</em>',
      'Watch the count update when you open your signed-in Amex dashboard.',
      'Illustrative dashboard &nbsp;·&nbsp; Live progress enlarged');
    await compose(page, '02-merchant-reminder', bose, 'See Amex Offers <em>as you shop.</em>',
      'Add an eligible offer right on the store’s website while signed in to Amex.',
      'Bose.com example &nbsp;·&nbsp; Offers vary by card');
    await compose(page, '03-card-reminder', citizen, 'Know <em>which card to use.</em>',
      'Already added the offer? The reminder shows the card and expiration date.',
      'Citizen Watch example &nbsp;·&nbsp; Offers vary by card');
    await compose(page, '04-search-by-card', search, 'Find offers<br><em>by merchant.</em>',
      'Check which offers you’ve added and which ones are still eligible.',
      'Search my offers &nbsp;·&nbsp; Dark mode', true);
    await compose(page, '05-controls', controls, 'Choose when<br><em>to add offers.</em>',
      'Add offers automatically or start a run yourself. Turn shopping reminders on or off separately.',
      'Extension controls &nbsp;·&nbsp; Light mode', true);
  }, { width: 1280, height: 800 });
  await sharp(path.join(root, 'store/icon128.png')).png().toFile(path.join(out, 'store-icon-128.png'));
} finally {
  await browser.close();
}
