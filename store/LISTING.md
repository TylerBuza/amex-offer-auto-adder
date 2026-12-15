# Chrome Web Store submission

## Submission record

- Submitted November 15, 2026; dashboard confirmed **Pending review**.
- Public listing verified live on November 17, 2026.
- December 15, 2026: submitted a listing-only update with the Midnight small
  promo tile, reminder-focused description, and five screenshots. The dashboard
  confirmed **Pending review** with the auto-add screenshot first and Bose
  second. Automatic publication after approval was selected.
- Version: **2.0.1**; publisher: **Tyler Buza**.
- Item ID: `binllhimembkpanceinpeogelljioehd`.
- Visibility: public; free of charge; all regions.
- Automatic publication after approval: enabled.
- Initial upload: store ZIP, 128px icon, two 1280x800 screenshots.
- Saved: listing, privacy disclosures, permission justifications, privacy URL,
  and reviewer instructions (no shared financial-account credentials).
- Google displayed its broad-host-permission extended-review notice.
- ZIP SHA-256: `3ac210f409b51ffca2d9dc02a12ee4f813670508b51f16bef1a0928bfea8cc93`.
- Public store URL:
  https://chromewebstore.google.com/detail/binllhimembkpanceinpeogelljioehd

## Store listing

### Gallery

Upload these five 1280 × 800 RGB PNGs in order:

1. [Auto-add progress on an illustrated Amex dashboard](../assets/screenshots/auto-add.png)
2. [Bose: add an eligible offer on the product page](../assets/screenshots/merchant-reminder.png)
3. [Citizen: see which card already has an offer](../assets/screenshots/card-reminder.png)
4. [Search by merchant and check enrollment by card](../assets/screenshots/search-by-card.png)
5. [Automatic and manual enrollment, reminder settings, and totals](../assets/screenshots/controls.png)

The gallery uses the packaged extension with a local, fictional account.
The enlarged reminders appear on public Bose and Citizen product pages.
The examples reflect reported offers at capture time, not guaranteed eligibility:
[Bose](https://www.nextcard.com/tools/card-linked-offers/merchants/bose),
[Citizen](https://www.nextcard.com/tools/card-linked-offers/merchants/citizenwatch),
and [Sony](https://www.nextcard.com/tools/card-linked-offers/merchants/sony-2).

### Search result artwork

Upload [small-promo.png](small-promo.png) under **Store listing → Promotional
images → Small promo tile**. This 440 × 280 RGB PNG fills the desktop search
thumbnail. The 128px extension icon has its own field.

<img src="small-promo.png" width="275" height="175" alt="Amex Offers: Auto-add and on-site alerts, with gold, platinum and blue cards on a midnight background">

To export the [vector source](small-promo.svg) again, run from the repository
root with `sharp` installed:

```sh
node -e "require('sharp')('store/small-promo.svg', {density: 288}).resize(440, 280).removeAlpha().png().toFile('store/small-promo.png')"
```

### Listing details

- Name: Amex Offer Auto-Adder
- Publisher: Tyler Buza
- Contact: tyler@buza.dev
- Language: English (United States)
- Suggested category: Shopping
- Homepage: https://github.com/TylerBuza/amex-offer-auto-adder
- Support: https://github.com/TylerBuza/amex-offer-auto-adder/issues
- Privacy: https://github.com/TylerBuza/amex-offer-auto-adder/blob/main/PRIVACY.md
- Price: Free

### Short description (v2.0.1 manifest)

Add eligible Amex Offers across your cards, search saved offers, and see merchant reminders. Independent tool by Tyler Buza.

### Proposed short description for a future package

Get Amex Offer reminders on matching shopping sites, auto-add eligible offers across your cards, and search saved deals.

### Detailed description

Get an Amex Offer reminder while you shop.

Open your Amex dashboard while signed in to add eligible offers across your
cards. Later, when you visit a matching store, a reminder in the bottom-right
corner shows the deal, which card to use, and when the offer expires.

For example, if you have a Bose offer, the reminder appears right on Bose.com.
You can check whether it's already on your card before you pay. The screenshots
show examples; offers and eligibility vary by card.

MERCHANT-SITE OFFER REMINDERS
- See an "Amex Offer available" reminder on matching shopping sites.
- If an offer is eligible but not yet added, choose "Add to card now" from
  the reminder while signed in to Amex.
- Hide reminders for the current session or permanently for a site, or turn
  Merchant offer heads-up off in the extension.

Reminders use the offers saved in your browser during the last run. Expired
offers are hidden. Less certain matches are labeled "Possible Amex Offer."

AUTO-ADD ACROSS YOUR CARDS

With "Auto-add on visit" enabled, enrollment starts when you open a signed-in
Amex page. Watch the number of offers added and skipped in the bottom-right
corner. The extension checks the cards returned by American Express, including
supported supplementary cards. You can also start a run with "Add offers now."

SEARCH AND TRACK YOUR OFFERS

Search cached eligible and added offers with card-specific status, deal details,
and expiration dates. View local enrollment counts, recent additions, per-card
run details, and live progress. Choose light, dark, or automatic appearance.

Getting started:
1. Sign in at global.americanexpress.com and open your dashboard.
2. Let auto-add finish, or open the extension and click "Add offers now."
3. Leave "Merchant offer heads-up" enabled for on-page reminders.
4. Visit a matching merchant website or open "Search my offers" in the popup.

Auto-add on visit and merchant reminders are enabled on first install and can be
turned off in the popup. Search reflects cached eligible/added offers, not
redeemed-offer savings history. Eligibility, enrollment, and credits are
controlled by American Express; rewards are not guaranteed. The integration uses
the US English Amex web interface and undocumented endpoints, which can change.

Account and offer data are processed locally and sent directly to American
Express for the features you use. First installation sends a random installation
identifier, version, and browser to buza.dev to count installs; the server records
a timestamp and country code when available. See the privacy policy for details.

Independent extension by Tyler Buza. Not affiliated with or endorsed by American
Express. Use of automated access may be restricted by American Express's terms.

## Privacy practices fields

Single purpose: Help signed-in American Express cardholders enroll in and use
eligible merchant offers, with local offer search and matching merchant reminders.

Permission justification — storage: Cache offer details, account-reference tokens,
per-card enrollment state, local history, and preferences so search and reminders
work across browser sessions.

Permission justification — scripting: Register the packaged merchant reminder
script on merchant domains found in the user's cached offer catalog. Remove
registrations when merchant reminders are disabled.

Host permission justification — *://*/*: Offers cover changing merchant domains.
The packaged reminder script runs only on domains derived from the cached catalog,
to show relevant offers while visiting those merchants. Amex hosts are used to
read and enroll offers with the user's signed-in session, and buza.dev receives
the first-install measurement request. Broad host access also allows the popup to
identify whether its active tab is the Amex site. No browsing history is uploaded.

Remote code: No. All executable scripts are packaged. Server responses are data,
not executable code. No eval, remote scripts, or external code loaders are used.

Data disclosures to review against the live dashboard wording:
- Personally identifiable information / identifiers: random install identifier;
  hosting infrastructure also sees IP/request metadata.
- Location: approximate country on the first-install record when available.
- Financial/payment information: card product labels, offer enrollment details,
  and account-reference tokens, processed locally and with Amex, not uploaded to
  the developer. No full payment-card numbers are intentionally collected.
- Authentication information: account-reference tokens and use of the existing
  Amex session; no passwords collected. Tokens stay local or go back to Amex.
- Website content: offer details obtained from Amex; processed locally.

Do not select "no user data" merely because account data stays local. Ensure the
final disclosures match the dashboard definitions and this privacy policy.
Certifications: no data sales; no unrelated purposes; no creditworthiness/lending
use. Owner must confirm these accurately describe the deployed service.

## Reviewer instructions

The popup can be opened without an account. Actual enrollment requires the
reviewer's own eligible US American Express account, signed in at
https://global.americanexpress.com/. No shared account or test credentials are
provided. Automatic enrollment is enabled at first installation; turn it off in
the popup before opening a signed-in Amex page if a manual run is preferred.

1. Sign in to Amex and open the popup from the toolbar.
2. Click Add offers now and observe the on-page progress notification.
3. Reopen the popup to see statistics and expand Search my offers.
4. Search a merchant name; expand a result to inspect its card-specific status.
5. Visit a matching merchant website to see the local reminder. Disable Merchant
   offer heads-up to unregister reminder scripts.

Offer availability varies by account. The developer cannot guarantee a particular
test offer. Store screenshots use illustrative account data with the packaged
popup, progress overlay, and merchant reminders.

## Build and upload

Run `node scripts/build-store.mjs`. ZIP the contents of `dist/chrome-web-store/`
with manifest.json at the archive root. Exclude the Firefox build, server code,
tests, and store documents. Upload the resulting store ZIP, not the old GitHub
release ZIP. This build uses Chrome Web Store updates and only storage/scripting
permissions in addition to host access.

Store icon: store/icon128.png (96px artwork centered in a transparent 128px canvas,
also included in the store build).

To refresh the gallery after building, install Playwright and Sharp locally and
run `node scripts/capture-store.mjs` with Microsoft Edge available. Only the two
public product pages and their static resources require a network connection.
The dashboard runs offline. Check `dist/store-assets/gallery/` at 640 × 400
before copying the PNGs into `assets/screenshots/` without the numeric prefixes.

The public privacy URL must be live before submission. Google must review and
approve the listing before it becomes public.
