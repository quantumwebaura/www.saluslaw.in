# SALUS LAW brand and content review

## Authority and limits
The original `Brand Guidelines - SalusLaw.pdf` was not present in the project, parent workspace, or current attachments. Review used the saved complete extraction (`reference/brand-text.txt`) and all 15 rendered pages (`reference/brand-1.png` through `brand-15.png`, combined in `reference/contact-sheet.png`). No new brand requirements were inferred. The original PDF remains needed to confirm these saved renders are the latest edition.

## Logo mapping
All nine files in `public/brand/logo/Salus Law Logo SVG/` were rendered and checked against the supplied logo suite. They are vector assets with matching proportions and approved fills:

| Suite | Variants | Use |
| --- | --- | --- |
| Primary Logo | Brown #34211B, Charcoal #1E1E1E, Ivory #DCD8CF | Brown on the shared ivory header/footer; ivory on dark intro; brown on the intro's ivory transition |
| Word Mark | Brown, Charcoal, Ivory | Approved compact secondary option; retained, no unnecessary substitution |
| Logo Mark | Brown, Charcoal, Ivory | Brown standalone symbol used as favicon; remaining variants retained |

Primary SVG viewBox: 565.27 x 499.63. Wordmark: 529.35 x 194.81. Symbol: 239.46 x 234.89. Existing primary logo display sizes and intro timing are retained. Replaced the footer's PDF-cropped raster with the official supplied primary vector. No filters, recoloring or logo redrawing added. Contact sheet: `reference/logo-suite-audit.png`.

## Fonts and colors
Source Sans 3 remains loaded with next/font/google and is now exposed through `--font-source-sans`, `--font-body`, and `--font-salus-body`, avoiding Arial/system overrides in functional text. No sizes or line heights changed. No licensed Brillante Var file was found outside dependency/build outputs. Existing Georgia/serif display fallback remains temporary; it is not the official font. Supply a licensed font file before configuring next/font/local.

Primary colors remain centralized in app/globals.css. SALUS aliases now reference those variables. Existing brand palette, photographic colors and 3D material textures are preserved. The guidelines discourage gavel imagery, but this request explicitly protects the existing statue/gavel composition; it was left untouched and remains a brand decision for the firm.

## Practices and About
Five displayed practice subdivisions map to four approved parents: Civil Litigation and Criminal Defence to Civil & Criminal Litigation; Family & Matrimonial Law to Family Law; Corporate Advisory to Company Law; Legal Consultancy to Legal Advice & Consultancy. Parent labels appear in detail pages. Existing grouped routes remain available. Card styling is unchanged.

Property Disputes remains recorded with approvalRequired:true, excluded from cards, generated detail routes and sitemap. No replacement service was invented. Confirm it before enabling it. Directory count is derived from confirmed entries. Existing service descriptions are retained for firm editorial review; the guidelines confirm broad service families, not each procedural detail.

Removed the unsupported EST. 2026 founding label, Roman firm heritage language, sculpture provenance, speculative mythology, a probability-assessment promise and an absolute communication promise. Meeting-photo accessible text no longer identifies unverified people as firm partners. About layout, photograph, statue and interactions remain intact.

## Works editing
`data/works.json` contains the five exact supplied sample objects and is the single source of content. `data/works.ts` types the interface and adapts presentation only; its five shelf seeds/colors preserve the existing first five volumes' materials and generated dimensions. Three.js geometry, lighting, furniture and motion source were not edited. No books are generated beyond the JSON entries.

Edit JSON values to update shelf titles, summaries, reading content, counters and detail slugs on rebuild. Keep ids and slugs stable for existing links. Optional year/outcome/image values render only when supplied. Image paths should identify approved assets in public/. Set isPlaceholder:false and an approved status only after firm review. Draft/sample detail routes use noindex and are excluded from the sitemap. No deployment was performed.

Reading dialog and standalone pages share WorkContent. Both clearly mark all current entries as demo placeholders, not real matters handled by the firm. Duplicated hardcoded library content and practice-generated books were removed. Former practice-based /our-work slugs are retired in favor of the five requested work slugs; no misleading redirects connect old subjects to unrelated works.

## Contact
No verified email, telephone, office address or map was found in application content. Enter approved values in `app/contact-config.ts`. Each field renders independently, so adding a phone does not require an email. Empty values create no contact links. The existing frontend form remains a draft preparer and never claims delivery. Layout is preserved.

## Changed application files
- data/works.json, data/works.ts (new editable works and presentation adapter)
- components/WorkContent.tsx (new shared work fields)
- components/LegalLibrary.tsx, app/our-work/[slug]/page.tsx (JSON integration and work labels)
- app/data.ts (removed duplicate library content, corrected service terminology, re-exported contact config)
- app/contact-config.ts, app/contact/page.tsx, components/ContactForm.tsx (configuration and independent contact fields)
- app/practice-directory.ts, components/PracticeInteractiveGallery.tsx, app/practice-areas/page.tsx, app/practice-areas/[slug]/page.tsx (approval flags, accurate parent labels/count)
- components/AboutHumanStory.tsx, app/about/page.tsx (unsupported copy and unused import)
- app/layout.tsx, components/SiteShell.tsx, components/salus/SalusIntro.tsx (official asset paths, font variable; no animation changes)
- app/globals.css, app/salus-practice-about.css (font/color token corrections only)
- app/sitemap.ts (new approved practice paths, excluded demo works)

Audit and browser scripts/screenshots are under scripts/ and reference/. No assets were deleted.

## Pending firm input
Original/current PDF; licensed Brillante Var font; verified contact details; Property Disputes approval; approved actual works to replace demo JSON; decision on retaining gavel imagery despite the guideline's general caution.

## Verification results
TypeScript: passed. ESLint: passed with no warnings. Production build: passed, 23 static pages. Browser verification passed at 1440, 1280, 768 and 390px: exactly five works; all five 3D selections and dialogs; five standalone routes with noindex; matching description/approach; no empty outcome/year/image; back controls and focus return; confirmed practice routes; consistent shared header; no horizontal overflow; contact draft explicitly unsent; no browser page errors. In-memory JSON edit test confirmed titles and summaries propagate through the shelf adapter. Before/after screenshots are saved under reference/compliance-*.png. Changes in copy, five-volume count, approved logo assets and functional font are intentional; shelf design/CSS, 3D source, hero and motion configuration were not changed.

## Practice category correction (supersedes the earlier subdivision review)
At the client's explicit direction, the Practice Areas directory now contains only Civil & Criminal Litigation, Family Law, Company Law, and Legal Advice & Consultancy. app/practice-directory.ts is the single source for cards, overview links, detail routes, and sitemap entries; app/data.ts re-exports it for compatibility. Removed subdivision entries, the pending Property Disputes entry, detailed subservices, typical-issue claims, and duplicate sitemap paths. Only the four established official-category detail URLs are generated. Descriptions use general brand positioning from the saved guideline pages. Existing card CSS, hover effects, fonts, colors, and all unrelated UI are unchanged. TypeScript, lint, and production build pass; the build generates exactly four practice detail pages. Browser verification confirms four cards, four desktop columns, two mobile/tablet columns, matching detail headings, back controls, keyboard focus, hover, and touch navigation at 1440, 1280, 768, 390, and 320px.
