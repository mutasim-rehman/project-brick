# Site Killick

Site Killick’s website introduces the construction operations platform, its hardware, workflows for 15 roles, and Killick AI. The client redesign supports dark and light themes across desktop, tablet, and phone.

## Run locally

```sh
npm install
npm run dev
```

Vite serves the site at `http://localhost:5173`. Run `npm run build` to generate the production bundle and prerendered pages in `dist`. Run `npm run preview` to serve that build.

`npm test` runs the unit and route checks. With Playwright and Chrome installed, `npm run test:browser` checks the responsive layouts, theme persistence, and core interactions against the dev server. Set `SITE_URL` to test a preview server and `CAPTURE_REDESIGN=1` to save screenshots under `artifacts/client-redesign`.

See [SITE_IMPLEMENTATION.md](SITE_IMPLEMENTATION.md) for the route map, content approval requirements, and public deployment settings.
