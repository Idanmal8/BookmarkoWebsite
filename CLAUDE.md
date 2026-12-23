# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

BookmarkoWebsite is the marketing/landing site for Bookmarko (bookmark-o.com). It is a single-page Vue 3 + Vite + TypeScript app using Pinia for state. No vue-router — routing is done manually via `window.location.pathname` / `window.location.search`. It also hosts the account-deletion and email-confirmation flows required by the Apple App Store and Google Play.

## Commands

```bash
npm run dev       # Vite dev server (http://localhost:5173)
npm run build     # vue-tsc type-check + vite build → dist/
npm run preview   # serve the production build locally
```

There are no test or lint scripts configured. `vue-tsc` is the only check — the build fails on type errors. Run `npm run build` before pushing.

## Architecture & Routing

No vue-router. `App.vue` resolves a `Route` at mount time from `window.location` and renders the correct component with `v-if / v-else-if`:

| URL / condition | Route value | Component rendered |
|---|---|---|
| `?confirmed` or `#confirmed` in URL | `email-confirmed` | `EmailConfirmed.vue` |
| `/delete-account/confirm` | `delete-confirm` | `DeleteAccountConfirm.vue` |
| `/delete-account` | `delete-request` | `DeleteAccountRequest.vue` |
| `/changelog` | `changelog` | `Changelog.vue` |
| `/newsletter` | `newsletter` | `Newsletter.vue` — Idan's personal newsletter, not Bookmarko's (`../tasks/IDAN_NEWSLETTER.md`) |
| `/idan` (case-insensitive) | `links` | `LinkPage.vue` — Idan's link-in-bio page (Linktree replacement). Content is in `src/data/links.ts`; no Navbar/Footer |
| `/idan/picks` (case-insensitive) | `picks` | `PicksPage.vue` — Idan's Amazon affiliate picks (tag `bookmarkostor-20`). Content in `src/data/picks.ts`, covers self-hosted in `public/links/covers/` (Open Library — never Amazon images or hardcoded prices, per the Associates agreement). Shares `LinkBackdrop.vue` with `/idan` |
| `/benefits-of-reading`, `/daily-reading-habit`, `/gamified-reading-app`, `/goodreads-alternatives`, `/book-tracker-with-ebook-reader` | `guide` | `GuidePage.vue`: the reading guides. All copy, sources and dates are in `src/data/guides.ts`; `src/utils/guideHtml.ts` renders it for both the page and `scripts/seo.ts`. A new guide is one entry there (plus a line in `public/llms.txt`): route, menu, footer, sitemap and JSON-LD follow. The build fails on a dash in the copy or an unknown source |
| `/newdesign` (case-insensitive) | `new-design` | `NewDesign.vue` |
| anything else | `home` | Full landing page sequence |

The `home` route is `HomePage.vue`, a lazy chunk that `seo.ts` preloads on `/` only, so other pages do not download Rive and GSAP. Its sections: `HeroFlight → AppShowcase → ReadingPath → QuestsBadges → GoodreadsImport → GinieSection → Reviews → Quote → Finale`. `ReadingPath` is the reading game's section (the app's own vector art in `src/assets/reading-path/`), `GoodreadsImport` also covers ebooks from Google Drive and Dropbox, and `Reviews` shows real Google Play reviews in English under made-up names (the owner's rule: never a reader's real name on the site). This page went live 2026-11-24; the old landing page, its `NEW_HOME_LIVE` switch and `?preview=1` are gone. `scripts/seo.ts` writes the matching crawlable headings at build time, so keep `HOME_BODY` in step with the sections. `Navbar` and `Footer` are shown on all routes except `email-confirmed` and `new-design`.

**Components (`src/components/`):**
- `Navbar.vue` — a glass card floating 12px from the top (after docker.com). It goes dark over any section marked `data-nav="dark"` and light elsewhere, so mark new dark sections. Variants: `home`, `plain`, and `newsletter` (its own cream strip)
- Landing sections: `HeroFlight` (the opening scene: Boo flies in and pitches a book that becomes real ones, in a galaxy over a turning night Earth), `AppShowcase` (`#shelf`), `ReadingPath`, `QuestsBadges`, `GoodreadsImport`, `GinieSection`, `Reviews`, `Quote`, `Finale`, `Footer`
- `Bookshelf.vue`, `Changelog.vue` — secondary content components
- `EmailConfirmed.vue` — landing target for backend email confirmation links
- `DeleteAccountRequest.vue` / `DeleteAccountConfirm.vue` — store-compliance account deletion flow
- `NewDesign.vue` — staging area for new design iterations (hidden route)

**State (Pinia stores, `src/stores/`):**
- `waitlist.ts` — waitlist signup; fakes a `BASE_COUNT = 3123` offset on the displayed count; reads `VITE_API_BASE_URL`.
- `accountDeletion.ts` — drives the two-step account deletion request/confirm flow.

**`src/composables/useReveal.ts`** — IntersectionObserver-based scroll-reveal helper used across sections.

**`src/data/changelog.ts`** — hand-maintained changelog entries array rendered by `Changelog.vue`. Update this file when releasing new app features.

**Path alias:** `@` resolves to `src/` (configured in `vite.config.ts`).

## SEO / static page generation

GitHub Pages has no SPA rewrite, so before this every path except `/` answered with a real HTTP **404** (`404.html` bounced browsers to `/`, but crawlers read the status and dropped the URL — nothing but the homepage could be indexed).

`scripts/seo.ts` is a build-only Vite plugin (`closeBundle`) that fixes this. For every known route it writes `dist/<route>/index.html`, so Pages serves a 200:

- Static routes: `/blog`, `/changelog`, `/roadmap`, `/delete-account`, `/delete-account/confirm`, `/newdesign`
- One page per blog post, from `GET {VITE_API_BASE_URL}/blog?limit=200` at build time

Each copy is the built `index.html` with two substitutions:

1. The `<!--seo-->…<!--/seo-->` block in `index.html` is swapped for that route's title, description, canonical, OG/Twitter tags and JSON-LD. **Keep those markers** — the build throws without them.
2. `<div id="app"></div>` is filled with crawlable markup (blog posts ship their full rendered body). Vue discards it when it mounts.

Blog posts also get their API JSON in `<script id="post-data">` right after `#app`, and the blog store renders from it instead of calling the API. Google renders pages with JavaScript, and when that call failed or was slow it saw "Could not load this post" and reported a Soft 404 (Search Console, 2026-12-01).

`/delete-account*` and `/newdesign` get `robots: noindex` and stay out of the sitemap. `dist/sitemap.xml` is written in the same hook; `public/robots.txt` points at it — that file must exist at the origin or Cloudflare serves its own managed robots.txt, which advertises no sitemap.

If the blog API is unreachable the build warns and ships without post pages rather than failing the deploy.

### Entity signals for search engines and AI assistants

"Bookmarko" is also the name of several bookmark managers, so every page says plainly that this one is a book tracking app (plan and evidence: `../tasks/SEO_AI_VISIBILITY.md`).

- `ORG_NODE` in `scripts/seo-shared.ts` is the Organization node at the top of every generated page's `@graph` (AMP included). The homepage's JSON-LD in `index.html` is written by hand and repeats it, plus the founder `Person` and the `MobileApplication`. Change them together.
- `public/llms.txt` is the plain-text fact sheet for AI agents. It carries no prices (they change; it points at the store pages) and links only to pages that exist. Update it when a feature ships or is removed.

### IndexNow

Every deploy announces URLs to IndexNow (Bing, and through it ChatGPT search, Copilot and DuckDuckGo; also Yandex, Seznam, Naver). The build job runs `scripts/indexnow.mjs`: a push or manual run sends every sitemap URL, while the nightly run sends only URLs missing from the live sitemap, which are the day's new blog posts. That diff only works before the deploy replaces the live sitemap. The deploy job posts the payload after `deploy-pages`, with `continue-on-error`, so a refused ping never fails a good deploy. The key file `public/da561e0507a11c28bfda97b57ab9dd9d.txt` must stay served at the site root, because it is how the engines verify the key; it is public by design. Renaming the key means changing both the file and `KEY` in the script.

### AMP

`scripts/amp.ts` emits an AMP variant of every blog post at `/blog/:slug/amp`, written by the same `closeBundle` hook. Blog posts only: AMP forbids author JavaScript, so the interactive routes (`/`, `/roadmap`, `/delete-account`) cannot have a valid AMP variant that still works, and one that dropped the interaction would violate AMP's content-parity rule.

The pairing Google asks for is bidirectional and both halves are generated:

- the canonical post carries `<link rel="amphtml" href=".../amp/">` (via the `ampRoute` field on `Page` in `seo.ts`)
- the AMP copy carries `<link rel="canonical">` back at the post

AMP pages stay **out of `sitemap.xml`** — they declare the canonical post as canonical, so that is the URL Google should index.

`assertValidAmp()` runs on every generated document and **throws**, failing the build, if the required tags are missing or something AMP bans slips in (author `<script>`, raw `<img>`, `!important` in `<style amp-custom>`, a stylesheet over 75KB). It is a structural check, not the full spec. For the authoritative answer:

```bash
npm run build && npm run validate:amp   # pulls the official amphtml-validator via npx
```

**Content parity is a hard AMP rule**, so the AMP copy mirrors `BlogPost.vue`: title, book/author, date, cover, rendered body, and the Bookshop.org affiliate CTA. If you add something readers can see or do on `BlogPost.vue`, add it to `ampDocument()` too. (`rating` is on the post but rendered by neither, so it is correctly absent from both.)

The affiliate CTA is click-tracked through `<amp-analytics>`, not the `trackAffiliateClick` fetch that `BlogPost.vue` uses — AMP allows no author JavaScript. Two things make that work, both of which look odd out of context:

- It posts to **`/affiliate/click/beacon`**, not `/affiliate/click`. amp-analytics builds a single request URL and puts every value in the query string whatever transport it uses, so it can never send the JSON body the regular route reads. The beacon route takes the same fields from `@Query()`.
- Production CORS must allow **`https://bookmark--o-com.cdn.ampproject.org`**, Google's AMP Cache, which serves these pages from its own domain. That lives in `CORS_ORIGINS` in the backend's `deploy.prod.sh`, not in code.

Clicks are reported with `surface: BLOG_POST_AMP` so they stay separable from the Vue page's `BLOG_POST`. That separation is the health check: a flat zero on that surface means AMP tracking has broken, which is otherwise silent.

Every value in the beacon URL is a per-post constant, so it is baked in at build time and needs no AMP substitution vars. The config is serialised with `JSON.stringify`, *not* the HTML escaper — a `<script type="application/json">` body is not HTML, so an escaped `&` would reach the URL literally as `&amp;`.

`/blog/:slug/amp` is also handled in `App.vue`: it redirects to the canonical post. Pages serves the static AMP file so the SPA normally never sees that path, but it does under `npm run dev` and when a build shipped without post pages (blog API down) leaves an indexed AMP URL falling through to `404.html`. Without the redirect it resolves to a `blog-post` whose slug is `<slug>/amp`.

`src/utils/markdown.ts` is shared with the Vue app and currently emits only AMP-safe tags. If it ever learns image or embed syntax, `ampBody()` in `amp.ts` is where that has to be translated to `<amp-img>` / `<amp-iframe>` — the build will fail until it is.

Note that AMP is optional for Google Search: it is not required for Top Stories or any other Search feature, and Google indexes AMP and non-AMP pages by the same standard. This exists as a performance variant, not a ranking one.

## API Integration

All stores and components that call the backend read `import.meta.env.VITE_API_BASE_URL` — never hardcode the URL. Trailing slashes are stripped in the store. No auth — the website calls only public/unauthenticated endpoints (`/waitlist`, `/delete-account/*`).

## Deployment (CI/CD)

`.github/workflows/deploy.yml` deploys to **GitHub Pages** on every push to `main` (plus manual `workflow_dispatch`):

1. `npm ci && npm run build` with `VITE_API_BASE_URL` set to the production Cloud Run URL (`https://bookmarko-backend-production-587868624215.europe-west1.run.app`) — baked into the JS bundle at build time.
2. `actions/upload-pages-artifact` (path: `dist/`) → `actions/deploy-pages`, protected by `concurrency: group: pages, cancel-in-progress: true`.

A `schedule:` cron also rebuilds nightly (07:30 UTC). This is not cosmetic: `scripts/seo.ts` bakes a static page + sitemap entry per blog post **at build time**, so a post published by the daily blog routine is invisible to crawlers until the next build.

**Merging to `main` is the release.** There is no staging environment. The custom domain (`bookmark-o.com`, `www.bookmark-o.com`) is configured in GitHub Pages settings — not in this codebase. `permissions: pages: write, id-token: write` are required for the deploy step.
