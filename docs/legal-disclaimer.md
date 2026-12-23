# SALUS LAW disclaimer handoff

**Approval required before production deployment:** the copy in
`data/legal-disclaimer.ts` is the client's proposed draft. Have SALUS LAW's client
or legal team review and approve it. This implementation does not certify legal
compliance.

The heading uses the project's existing `--font-display` token (Brillante Var
with the existing Georgia fallback). The current project notes that the licensed
Brillante webfonts are pending. Body text uses the existing Source Sans 3 token.

## Behavior

- The root layout mounts one persistent controller alongside the existing shell.
- The controller observes `html[data-salus-intro="ready"]`, which the existing
  hero sets after the video/GSAP handoff, skip, reduced-motion bypass, or fallback.
  Two animation frames allow the revealed hero to paint, then a **4000 ms** timer
  starts. It does not start at initial page mount.
- Direct entry on another route opens the disclaimer there immediately after
  hydration. Navigating away from home during the countdown also gates the
  destination. An open or declined dialog stays open across client navigation
  and browser history changes.
- I Agree stores only `"1"` in sessionStorage under
  `salus-law-disclaimer-accepted-v1`, fades out, restores focus and scroll, and
  retains the current route. Refresh and navigation preserve acceptance in the
  same session. Change the versioned key to require fresh acknowledgement.
- Decline records no acceptance and retains the modal barrier with a Review
  Disclaimer Again action. Escape and backdrop clicks cannot dismiss it.
- Native dialog top-layer behavior blocks background interaction. Explicit Tab
  wrapping, a focusable reading region, focus restoration, scroll locking,
  viewport/safe-area sizing, fixed actions, and reduced-motion styling are included.
- When browser storage is unavailable, acceptance remains in memory for the
  mounted app lifetime; persistence across refresh is then unavailable.
- All countdown/close timers, animation frames, and listeners are cleaned up.
  Strict Mode cannot leave duplicate dialogs or release an active scroll lock.

The landing, hero and shared shell code are unchanged. No third-party dependency,
tracking, personal information storage, network submission, or external redirect
is added.

## Files to share

| File Path | Changes Made | Status | Shared File? |
|---|---|---|---|
| `app/layout.tsx` | Import and mount LegalDisclaimer after SiteShell | Modified | Yes: manually merge these two additions |
| `components/LegalDisclaimer.tsx` | Persistent controller, native modal and interactions | Created | No: copy complete file |
| `components/LegalDisclaimer.module.css` | Scoped branding, responsive layout and motion | Created | No: copy complete file |
| `data/legal-disclaimer.ts` | Editable proposed copy and versioned storage key | Created | No: copy complete file |
| `scripts/verify-legal-disclaimer.mjs` | Playwright flow, timing and responsive checks | Created | No: optional verification file |
| `docs/legal-disclaimer.md` | Approval note and implementation handoff | Created | No: optional documentation |
| `artifacts/legal-disclaimer-desktop.png` | Desktop homepage preview | Created | No: optional evidence |
| `artifacts/legal-disclaimer-mobile.png` | Mobile homepage preview | Created | No: optional evidence |
| `artifacts/legal-disclaimer-820x1180.png` | Tablet direct-entry preview | Created | No: optional evidence |
| `artifacts/legal-disclaimer-844x390.png` | Landscape direct-entry preview | Created | No: optional evidence |
| `artifacts/legal-disclaimer-390x844.png` | Mobile direct-entry preview | Created | No: optional evidence |

No files were deleted or renamed. No global CSS was changed. Build commands
regenerate ignored `.next/` and `out/` output, plus `tsconfig.tsbuildinfo`.
Regenerate these locally instead of manually merging them.

## Verification

Run `npm run dev -- --port 3100`, then
`node scripts/verify-legal-disclaimer.mjs`. To test another server, set
`SALUS_TEST_URL` to its origin first. Requires the project's existing Playwright
dependency and local Chrome.

The browser check uses the real video ending and existing GSAP completion
callback. It measures the hero-ready-to-dialog interval and verifies the scheduled
4000 ms timeout. It also covers skip, reduced motion, I Agree, Decline/review,
Escape/backdrop blocking, keyboard containment, refresh, same-session navigation,
navigation during countdown, browser Back while declined, fresh browser sessions,
direct practice/about/contact entry, unavailable storage, and desktop/tablet/
mobile/landscape viewport fit. Screenshots are saved in `artifacts/`.

Static checks: `npm run typecheck`, `npm run lint`, and `npm run build`.

Final verification passed against the production export on 2 November 2026:
TypeScript, lint, production build, and every browser scenario above. Measured
hero-ready-to-dialog intervals were 4057 ms for natural completion, 4039 ms for
skip, and 4026 ms for reduced motion (including paint scheduling before the
4000 ms countdown). The final browser run also confirms forward/reverse Tab
containment and focus restoration when the carousel has hidden the old target.
