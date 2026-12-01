# Frontend completion

The existing homepage story and its assets are unchanged. The other pages retain the neutral studio palette, violet accents, typography, curved line treatments and shared navigation.

## Available without a backend

- Pricing: currency, employees (1–10,000), sites, billing period, six workflows, four hardware quantities and onboarding. Local device save/reset, JSON export and a configuration link into Contact. Only the configuration is saved, following an explicit button click; personal contact details are not written to browser storage.
- Contact: three steps with field validation, optional preferred meeting date/time, IANA time-zone override, DST gap validation, review, consent and a downloadable JSON brief. An optional calendar export is a tentative personal reminder, with no attendees or invitation. Meeting preferences are never represented as confirmed appointments.
- How It Works: nine selectable and linkable role guides, seven onboarding steps per role, three daily workflow steps, and an example exception. These are proposed guides for content review.
- Training: native accessible video markup, captions, transcripts, speed controls and an error message when approved videos are supplied. The empty library is explicit; no stock or fabricated training recording is used.
- Platform: operational problem, inputs, output, decision, roles and availability context for every workflow.
- Self-service page guide: closed by default, with product, pricing and contact guidance; no chat service or messages are sent.
- SEO: unique page metadata, Open Graph and Twitter metadata, a canonical HTTPS origin setting, sitemap and robots output. Preview builds are noindex. Draft policy and workspace-access routes remain noindex.
- Performance: route-level imports for pricing, contact, learning, hardware and the homepage. Three.js remains a separate lazily loaded package. The initial HTML is prerendered for each route from the same renderer used by the client.

## Content inputs still needed

Approved commercial price lists, actual screenshots, training videos, final company/contact details and counsel-approved policies cannot be invented. Existing preview/draft states remain until those assets arrive.

Approved prices can be added to `src/site/commercialData.js`; the calculation interface is documented there. Monthly software is base + employees × seat + selected workflows × module. Annual billing applies the explicitly supplied annualDiscount. Hardware and optional setup are one-time charges; taxes are excluded pending approved rules. If any required price field is invalid, totals remain unavailable.

Add approved training entries to `trainingVideos` in `src/site/learning.js`, using local MP4 media, WebVTT captions, a poster, duration and complete transcript. Keep videos matched to the relevant roleId. This array starts empty.

Set `VITE_SITE_URL` to the real public HTTPS origin before a production build. Without it, robots.txt disallows crawling and page metadata is noindex. The social image uses the supplied brand asset.

`VITE_API_BASE`, `VITE_CONTACT_EMAIL` and `VITE_APP_URL` retain their documented optional behaviors. No new backend, database, authentication or admin panel was added.

## Verification

Run `npm test` and `npm run build`. `npm run test:browser` uses separately installed Playwright and Chrome; it now targets the current frontend instead of obsolete homepage controls and sample prices. Browser checks can also be run through the in-app browser.

Automated checks cover configuration normalization, absent/invalid prices, calculation against a test-only fixture, independent snapshots, DST conversion and gaps, tentative calendars, complete role content, metadata and active route rendering. These checks do not replace an independent accessibility audit or field Core Web Vitals measurement.
