// A local account illustration behind the unmodified store build's progress UI.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const dashboard = (card) => `<!doctype html><meta charset="utf-8">
<style>
  *{box-sizing:border-box}body{margin:0;background:#f7f8f9;color:#333;font:16px Arial,sans-serif}
  nav,section{display:flex;align-items:center}
  nav{height:65px;background:#002663;color:#fff;gap:41px;padding:0 52px;font-size:18px}
  nav b{line-height:60px;border-bottom:4px solid #66b7ff}
  section{height:196px;gap:30px;padding:0 52px;background:white;border-bottom:1px solid #ddd}
  section svg{width:214px;filter:drop-shadow(0 3px 5px #14284e40)}
  h1{margin:0 0 10px;font-weight:400;font-size:30px;color:#182d4e}
  section span{color:#006fcf;margin-left:auto}
  main{margin:34px 52px;display:grid;grid-template-columns:1.05fr 1fr .97fr;gap:22px}
  article{background:white;border-radius:8px;border:1px solid #dedede;padding:34px 28px;box-shadow:0 2px 4px #0b21470a}
  h2{font-size:19px;font-weight:400;margin:0 0 12px}
  .amount{font-size:37px;letter-spacing:-.6px;color:#152b4c}
  p{margin:9px 0 25px;color:#666;font-size:16px}
  .button{display:inline-block;color:#006fcf;border:1px solid #006fcf;border-radius:5px;padding:14px 20px}
  .primary{background:#006fcf;color:#fff}
</style>
<nav><b>Home</b> Statements &amp; Activity　 Payments　 Account Services　 Rewards &amp; Benefits</nav>
<section>${card}<div><h1>Platinum Card®</h1>Account ending in •••••</div>
  <span>View All Cards　⌄</span></section>
<main>
  <article><h2>Total Balance</h2><div class="amount">$1,284.60</div>
    <p>View Balance Details</p><div class="button primary">Make a Payment</div></article>
  <article><h2>Remaining Statement Balance</h2><div class="amount">$0.00</div>
    <p>No payment due</p><div class="button">Statements</div></article>
  <article><h2>Membership Rewards® Points</h2><div class="amount">74,580</div>
    <p>Available points</p><div class="button">Explore Rewards</div></article>
</main>`;

// Dates are fixed to the original capture. Amounts are examples, never a
// promise of eligibility. Public offer references are in store/LISTING.md.
const offers = {
  'Platinum Card': [
    'Southwest Airlines', 'Best Buy', 'Marriott', 'Ray-Ban', 'Adidas', 'Grubhub',
    ['Sony Electronics', 'sony.com', 'Earn 20% back, up to $50.', '04/04/27'],
    ['Citizen Watch', 'citizenwatch.com', 'Spend $275 or more, earn $75 back.', '12/31/26'],
  ],
  'Gold Card': [
    'Hertz', 'Delta', 'Caraway', 'Nordstrom', 'Avis', 'Sephora',
    ['Bose.com', 'bose.com', 'Spend $300 or more, earn $50 back.', '02/02/27', false],
  ],
  'Blue Cash Everyday': [
    'Hyperice', 'Netgear', 'Viator', 'IHG Hotels & Resorts',
    ['Sony Electronics', 'sony.com', 'Earn 20% back, up to $50.', '04/04/27', false],
  ],
};

export async function captureDashboard(page, card, date) {
  await page.route('**/*', route => route.abort());
  await page.setContent(dashboard(card));
  await page.clock.install({ time: new Date(date.getTime() - 1000) });
  await page.clock.pauseAt(date);
  await page.evaluate((offers) => {
    const storage = { enabled: true, history: [] };
    const accounts = Object.keys(offers).map(name => ({
      account_token: name, product: { description: name },
    }));
    // Earlier runs give the popup meaningful daily, weekly and monthly totals.
    const previous = ['Alaska Airlines', 'Allbirds', 'Alo', 'Baskin Robbins', 'Chewy',
      'Enterprise', 'Hilton', 'Lowe’s', 'Omni Hotels', 'Raymour & Flanigan', 'Turo',
      'Panera Bread', 'Wine Access', 'TUMI', 'Shell', 'The Peninsula Hotels', 'Target',
      'Caesars Rewards', 'Carhartt', 'Hotels.com', 'Chewy.com', 'Michaels', 'Ralph Lauren',
      'Macy’s', 'Starbucks', 'Staples', 'Vince', 'Under Armour', 'Walmart', 'Tommy Hilfiger',
    ].map((title, i) => {
      const days = i < 12 ? 24 : i < 23 ? 8 : 1;
      storage.history.push({ t: Date.now() - days * 86400000, m: title, c: 'Platinum Card' });
      return { title, offerId: `past-${i}`, offerType: 'MERCHANT' };
    });
    const catalog = new Map();
    const eligible = new Set();
    for (const [card, rows] of Object.entries(offers)) {
      catalog.set(card, rows.map((row, i) => {
        const [title, domain, shortDescription, expiry, success = true] =
          typeof row === 'string' ? [row] : row;
        const offerId = `${card}-${i}`;
        if (success) eligible.add(offerId);
        return {
          offerId, offerType: 'MERCHANT', title, shortDescription,
          terms: domain ? { details: 'Online at ' + domain } : {},
          expiration: expiry ? { text: 'Expires ' + expiry } : {},
        };
      }));
    }
    window.fixture = storage;
    window.chrome.storage = { local: {
      get: (defaults, cb) => cb({ ...defaults, ...storage }),
      set: next => Object.assign(storage, next),
    } };
    window.chrome.runtime = { onMessage: { addListener() {} }, sendMessage() {} };
    // All traffic, including enrollment, terminates here in the offline page.
    window.fetch = async (_url, options) => {
      if (!options.body) return Response.json({ accounts });
      const { requestType, offerPage, accountNumberProxy, offerId } = JSON.parse(options.body);
      switch (requestType) {
        case 'OFFERSHUB_LANDING':
          return Response.json({ recommendedOffers: { offersList: { page1: catalog.get(accountNumberProxy) } } });
        case 'ADDEDTOCARD_LANDING':
          return Response.json({ addedToCardViewAll: { offersList: {
            page1: accountNumberProxy === 'Platinum Card' ? previous : [],
          } } });
        case 'OFFERSHUB_ENROLLMENT':
          return Response.json({ status: { purpose: eligible.has(offerId) ? 'SUCCESS' : 'SKIPPED' } });
        default: throw Error(`Unexpected fixture request: ${requestType} ${offerPage}`);
      }
    };
  }, offers);
  await page.addScriptTag({ content: await readFile(new URL('../dist/chrome-web-store/content.js', import.meta.url), 'utf8') });
  const overlay = page.locator('#amex-auto-add-overlay');
  // Advance Chromium's virtual clock through the normal auto-start and delays.
  await page.clock.runFor(1500);
  for (let i = 0; i < 90 && !await page.evaluate(() => window.fixture.history.at(-1)?.m === 'Nordstrom'); ++i)
    await page.clock.runFor(100);
  assert.match(await overlay.innerText(), /Adding Amex offers…\s+12 added · 0 skipped — Nordstrom/);
  await overlay.evaluate(el => Object.assign(el.style, { scale: '2.32', transformOrigin: 'bottom right', margin: '0 19px 14px 0' }));
  const image = await page.screenshot({ animations: 'disabled' });
  for (let i = 0; i < 16 && !await page.evaluate(() => !!window.fixture.lastRun); ++i)
    await page.clock.runFor(600);
  const data = await page.evaluate(() => window.fixture);
  assert.equal(data.lastRun.added, 18);
  assert.deepEqual(data.lastRun.perCard.map(c => c.added), [8, 6, 4]);
  assert.match(await overlay.innerText(), /Offers added!/);
  return { image, data };
}
