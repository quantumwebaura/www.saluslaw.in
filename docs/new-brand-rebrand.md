# SALUS LAW rebrand against the November 2026 guidelines

The reference for this update is the supplied New Brand Guidelines – SalusLaw PDF. Pages 4–7 identify the horizontal combination mark and standalone symbol. Pages 8–10 define the palette, typography and imagery.

## Implementation

- The four supplied SVGs in public/brand are byte-for-byte copies. The cream complete logo appears on the deep-brown header and footer. The brown complete logo appears on the disclaimer and practice reader toolbar. The standalone marks appear in editorial panels and in the browser and Apple touch icons. The social artwork uses the brown complete logo on warm ivory.
- The global palette defines deep brown (#34211B), warm ivory (#DCD8CF) and soft charcoal (#1E1E1E). Shared navigation, actions, footer, headings and reader chrome use the palette. The cream logo SVG retains its supplied #DCD7CE fill. The warm-ivory website surfaces use the PDF’s #DCD8CF value.
- The homepage opens directly on an editorial hero with manually selected content and a visible contact action. About no longer displays the golden-scales imagery. The articles placeholder is live text. The practice shelf and document reader remain available. The disclaimer still opens on first visit with its existing homepage delay.
- Source Sans 3 is configured for body copy, controls and interim display headings. The licensed Salden Roman webfont is required for final display typography.
- The existing team photo is used as editorial imagery on About and in the homepage’s second panel. Confirm its approved use and consider a naturally lit team or consultation photograph for the primary hero. The About heritage sculpture and existing book-cover artwork were retained and should be reviewed with the firm.

## Changed source

- Shared layout and brand styles in app/layout.tsx, app/globals.css, app/brand-system.css, app/shared-header.css, app/salus-cinematic.css and app/salus-practice-about.css.
- Homepage and articles in app/page.tsx, app/articles, components/salus/HeroCarousel.tsx and components/salus/hero-carousel.css.
- Shared UI in SiteShell, LegalDisclaimer, EditorialAbout, AboutHumanStory, PracticeLibrary and LegalLibrary, with corresponding styles and CSS modules for About, the disclaimer, the practice cards, the sculpture and the practice reader.
- Logo assets in public/brand and browser and sharing assets in app. Legacy public logo and intro-video files and the retired video-intro code were removed.
- The existing site URL setting now accepts NEXT_PUBLIC_SITE_URL at build time for the social URLs, robots and sitemap.

## Release inputs

The licensed Salden Roman webfont, verified public domain, approval of the team photography and verified firm contact details remain pending. The contact form prepares a Gmail draft according to the existing behavior. The supplied workspace has no Git repository metadata, so a branch and pull request could not be created. No production deployment was performed.

## Verification

- The production build and its TypeScript check passed. ESLint reported no warnings or errors.
- Headless Chrome checked 34 exported page URLs at 1440, 834 and 390 pixels. The 102 captures are in artifacts/new-brand. This includes the home, About, Practice Areas and its detail pages, Sectors & Industries, Articles, Contact, the custom 404, and the destination reached by the legacy Our Work redirects.
- The browser checks found no page exceptions or horizontal overflow. They verified the shared logo loads and the header, footer and body resolve to the specified colours on every audited URL. The browser also exercised the disclaimer, mobile menu, homepage controls and contact draft with Gmail mocked.
- Solid deep brown and soft charcoal on warm ivory yielded contrast ratios of 10.71:1 and 11.72:1 respectively. This measures the palette pairings. A full accessibility conformance audit remains outstanding.
- The export currently uses localhost as the social image origin. Set NEXT_PUBLIC_SITE_URL to the verified public origin before the release build.
