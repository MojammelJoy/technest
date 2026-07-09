# Deployment Guide

TechNest is a static single-page app (Vite + React, client-side rendered, no server runtime required). Any static host works — this guide covers the three most common paths.

## Before you deploy — pre-launch checklist

- [ ] **Create `public/og-image.png`** (recommended 1200×630px). `index.html` and `src/config/site.ts` already reference `/og-image.png` for social-share previews, but no image file exists yet — until you add one, shared links will show a broken preview image on Facebook/Twitter/LinkedIn/etc.
- [ ] Set `VITE_API_BASE_URL` to your production API (only matters once the backend is actually wired up — see the README's [Backend Integration](./README.md#-backend-integration) section).
- [ ] Set `VITE_APP_URL` to your production domain.
- [ ] Decide on `VITE_USE_MOCK_DATA` — currently has no effect either way (see the same README section) until the hooks are updated to use the service layer.
- [ ] Set `VITE_GA_TRACKING_ID` if you want Google Analytics.
- [ ] Update the hardcoded production URL (`https://technest.vercel.app`) in `index.html`, `src/config/site.ts`, and `public/sitemap.xml`/`public/robots.txt` if you're deploying to a different domain.
- [ ] Run `npm run build` locally at least once and confirm it completes without errors before pushing to CI.

## Option 1 — Vercel (recommended)

The repo already includes a `vercel.json` with SPA rewrite rules, so client-side routes (e.g. `/products/some-slug`) resolve correctly on refresh/direct load.

**Via CLI:**
```bash
npm i -g vercel
vercel --prod
```

**Via Git integration (recommended for ongoing deploys):**
1. Push the repo to GitHub/GitLab/Bitbucket.
2. Import the project at [vercel.com/new](https://vercel.com/new).
3. Framework preset: Vite (auto-detected). Build command: `npm run build`. Output directory: `dist`.
4. Add environment variables under **Settings → Environment Variables** (see the list in the README).
5. Every push to your default branch redeploys automatically.

## Option 2 — Netlify

1. Connect the repository at [app.netlify.com](https://app.netlify.com).
2. Build command: `npm run build`. Publish directory: `dist`.
3. Add a `public/_redirects` file (or configure in the Netlify UI) with:
   ```
   /*  /index.html  200
   ```
   This is Netlify's equivalent of `vercel.json`'s SPA rewrite — without it, refreshing a deep link like `/account/orders` will 404.
4. Add environment variables under **Site settings → Environment variables**.

## Option 3 — Manual / any static host (S3+CloudFront, GitHub Pages, nginx, etc.)

```bash
npm run build
# Upload the contents of dist/ to your host
```

**Important:** because this is a client-side-routed SPA, your host must rewrite all unknown paths to `index.html` (a "SPA fallback"), not return a 404. How to configure this varies by host:
- **nginx**: `try_files $uri /index.html;`
- **S3 + CloudFront**: set the CloudFront custom error response for 403/404 to return `/index.html` with a 200 status.
- **GitHub Pages**: doesn't support server-side rewrites natively — either use hash routing or a `404.html` redirect trick.

## Environment variables reference

All variables are documented in `.env.example` and the README. At minimum for a production deploy you'll typically set:

```
VITE_API_BASE_URL=https://api.yourdomain.com/v1
VITE_APP_URL=https://yourdomain.com
VITE_USE_MOCK_DATA=false
```

Remember: none of the frontend env vars are secret — anything prefixed `VITE_` is inlined into the client bundle at build time and is publicly visible. Never put API keys or secrets behind a `VITE_` variable.

## Verifying a deploy

After deploying, check:
1. The homepage loads and images render (unsplash/dicebear-hosted images require outbound network access from the browser, not the host).
2. Direct-loading a deep route (e.g. `https://yourdomain.com/products`) works without a 404 — confirms the SPA fallback rewrite is configured.
3. `/robots.txt` and `/sitemap.xml` are reachable and reference the correct domain.
4. Toggling dark mode and refreshing preserves the choice (theme is persisted to `localStorage`).
5. Logging in with a demo account and completing a checkout flow end-to-end.
