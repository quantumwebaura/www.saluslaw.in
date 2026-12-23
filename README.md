# SALUS LAW

A static Next.js 16 App Router website. Existing routes, practice content, article pages, error pages and Source Sans 3 font loading are retained. No backend, form service, database or authentication is required.

## Run and verify

- `npm install`
- `npm run dev` (http://localhost:3000)
- `npm run typecheck`
- `npm run lint`
- `npm run build` (static deployment files are generated in `out/`)
- With the dev server running and Chrome installed: `node scripts/verify-flows.mjs` and `node scripts/browser-check.mjs`.

`npm run build` generates the production site, then `npm start` serves `out/` at http://localhost:3000. For another port, use `npm start -- --listen 3102`. Use `npm run dev` while editing; rebuild before serving updated production files.

## Brand and content

The complete 15-page PDF was reviewed. Approved brown, ivory and charcoal colors are centralized in `app/globals.css`. Original primary, wordmark and symbol artwork was cropped directly from page 6 into `public/brand/`; no logo was redrawn or recolored. `scripts/inspect-brand.mjs` and `scripts/brand-assets.mjs` reproduce PDF review images and crops.

**Brillante Var is missing.** Georgia is explicitly a temporary display fallback in `--font-display`; it is not the official font. Once licensed font files are supplied, load them with `next/font/local` in `app/layout.tsx` and bind the display variable. Source Sans 3 uses `next/font/google` and is self-hosted by Next.

**Contact details are unverified.** The previous example phone, email and address were removed. Set approved details in `app/data.ts`. Without an email, the contact form prepares a copyable draft; it never claims to send. With an approved email, it opens the visitor's email application, still without server-side delivery or storage.

**Published work was not supplied.** All five reading samples are clearly identified as drafts for review; dates were removed. No cases, outcomes, credentials, testimonials or team members have been invented. Four practice categories follow the PDF. Further service descriptions and all public copy need firm approval before publication, including professional-conduct review.

**The public domain is unverified.** Set `siteUrl` in `app/site.ts` to enable absolute sitemap URLs and the metadata base. The sitemap intentionally returns no domain URLs until configured. Add route canonical metadata when the final domain and URL policy are approved.

## Library integration

`components/BookshelfScene.tsx` adapts the supplied `text,txt` component. It retains the seeded book layouts, rounded geometry, generated cloth/paper/cover/spine textures, camera damping, hover response, focus/return flights, horizontal gestures and selection callbacks. Newsletter demo data and blue/purple colors were removed. Textures and geometry are disposed on cleanup. Auto-rotation was removed, rendering is on demand, and pixel density is capped.

`components/LegalLibrary.tsx` lazy-loads the scene, supplies typed data from `app/data.ts`, and opens a native, focus-contained reading dialog after the focus animation. Mobile, reduced-motion and unsupported WebGL environments use the HTML volume collection with the same complete reading content. The accessible collection is also available alongside the desktop scene.

## File map

- Reworked: `app/page.tsx`, `app/globals.css`, `components/SiteShell.tsx`, `components/LegalLibrary.tsx`, `components/ContactForm.tsx`.
- Added: `components/BookshelfScene.tsx`, `components/PracticeIndex.tsx`, `components/HeroArtwork.tsx`, `app/site.ts`, `app/robots.ts`, `app/sitemap.ts`, `public/brand/*`, ESLint configuration, browser verification and PDF scripts.
- Updated: `app/layout.tsx`, `app/data.ts`, practice, work, about and contact pages, package manifests.
- Removed: duplicate catch-all route (the real routes remain) and the unrelated Aurelia favicon. The actual brand symbol is configured as the favicon.
- Preserved unused legacy components: `Intro.tsx` and `PracticeScene.tsx`. They are excluded from the new lint scope; the redesign does not mount the blocking intro or gavel scene.

Screenshots and PDF review renders are in `reference/`. Browser flow checks cover every content route, unique titles, image decoding, repeated actual WebGL selections, closing, keyboard focus, mobile navigation, reduced motion, unsupported WebGL and honest inquiry drafts.

## Cinematic homepage / Lady Justice update

The homepage now uses `components/salus/SalusHero.tsx`, `SalusIntro.tsx`, `SalusArtwork.tsx`, and one coordinated GSAP timeline in `intro-timeline.ts`. Scene timings, session key, pointer limits and scroll limits are centralized in `motion-config.ts`. Homepage styles are isolated in `app/salus-cinematic.css`; the lower homepage sections and other route contents are preserved.

The initial serpent-ring direction was replaced at the user's explicit request with a bronze Lady Justice interpretation of the supplied reference. No serpent-ring assets are used or shipped. The figure is rendered from a transparent artwork; the two chain-and-pan regions are separately clipped and pivoted by about one degree to create a light hanging motion. The figure and official logo remain steady. This is layered 2.5D artwork, not a live 3D model. The official inverse logo is cropped unchanged from PDF page 15.

The full intro runs on the first homepage visit per browser session, includes Skip Intro and Escape controls, and is bypassed for reduced motion. The pans stop for reduced motion, offscreen content and hidden tabs. GSAP animations, listeners, intersection observers, animation-frame work, the failure guard, scroll lock and inert states are cleaned up on route exit. A small head script chooses the initial state before hydration; its dynamic HTML attribute is the reason for the narrowly scoped `suppressHydrationWarning` on the root HTML element. Without JavaScript, the hero remains visible.

The specifically named `Brand Guidelines - SalusLaw(1).pdf` was not present. The existing 15-page `Brand Guidelines - SalusLaw.pdf` was reviewed instead. Brillante Var files remain missing, so the documented Georgia fallback is retained.

Verify this feature against a running site with `node scripts/verify-cinematic.mjs`. To test the production export without a development HMR connection, run `node scripts/preview-export.mjs` after building, then `node scripts/verify-cinematic.mjs http://localhost:3100`. Screenshots are saved as `reference/justice-*.png`.
