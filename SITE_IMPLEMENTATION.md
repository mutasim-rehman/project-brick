# Site Killick website

The redesigned homepage connects the owner story to a five-area site explorer. Platform uses the client’s product screenshots in both themes, plus interactive sample records. Hardware walks through the NFC badge, Guard Tag, Tool Tag, and vehicle gateway. How It Works covers 15 roles and includes the existing written onboarding guides. Killick AI shows seven example conversations and the human review step.

## Routes

- `/`, `/platform`, `/hardware`, `/how-it-works`, `/killick-ai`, and `/pricing`
- `/book-a-demo` for demo, trial, and quote requests
- `/contact` for detailed enquiries and optional meeting preferences
- `/about`, `/legal`, eleven individual policy routes, and `/sign-in` for configured workspaces

The build uses the same page renderers for browser navigation and prerendered HTML. Static hosting should serve directory `index.html` files and use `404.html` for unknown paths. The dark theme is the first-visit default. Theme preferences are saved locally.

## Content and enquiry handling

- Platform images come from the client’s supplied design screens. Additional tabs use written examples where a product screenshot was unavailable. Roles and Killick AI use sample records.
- Pricing saves and downloads configuration drafts and can attach them to a quote request. Add approved regional pricing to `src/site/commercialData.js`. The published experience currently displays “Pricing pending” and accepts quote requests.
- Book a Demo collects an enquiry. Trial access and meeting times require follow-up. Contact can export a tentative personal calendar reminder for a preferred time.
- The legal index and individual policies show their review status. Publish the approved text, publication dates, and versions after legal review.

## Public environment settings

Copy `.env.example` to `.env` and set only the deployment settings you need. Values prefixed with `VITE_` are public.

- `VITE_API_BASE` enables live requests through `POST /api/v1/inquiries/submit`. The API must validate the qualification data and return an `inquiryRef`. Demo enquiries include an interest and worker range. Detailed Contact enquiries can include a meeting preference.
- `VITE_CONTACT_EMAIL` opens an email draft when the API is unavailable in the site configuration. With neither setting configured, both forms download a local request.
- `VITE_APP_URL` enables a link to a separately hosted workspace over HTTPS.
- `VITE_SITE_URL` sets the production origin for canonical URLs, social metadata, and the sitemap. Leave it empty for a noindex preview.
