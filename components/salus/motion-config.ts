/** Intro safety limits and the existing homepage interaction settings. */
export const salusMotion = {
  failSafeMs: 20000,
  sessionKey: "salus:intro-seen:v4",
  videoFrame: { x: 128, y: 64, width: 1024, height: 592 },
  handoff: { logoReveal: 0.65, hold: 0.3, move: 1.0 },
  pointer: { travelPx: 8, linePx: 7, returnSeconds: 1.2 },
  scroll: { sculptureDepth: 0.12, sculptureTravel: 65, textTravel: 20 },
} as const;

export const salusIntroVideo = {
  portraitQuery: "(width < 768px), (768px <= width < 1024px) and (max-aspect-ratio: 4/5)",
  // Match the decoded edges of each video while it is contained in the viewport.
  landscape: { src: "/videos/salus-loading-desktop.mp4", background: "#37231A" },
  portrait: { src: "/videos/salus-loading-mobile.mp4", background: "#37231C" },
} as const;

// Inline the cover and visibility gate so neither depends on CSS chunks or hydration.
export const salusIntroCriticalCss = `
html { --salus-intro-background: ${salusIntroVideo.landscape.background}; }
@media ${salusIntroVideo.portraitQuery} {
  html:not(:has(.salus-intro-video[src])) { --salus-intro-background: ${salusIntroVideo.portrait.background}; }
}
html:has(.salus-intro-video[src="${salusIntroVideo.portrait.src}"]) {
  --salus-intro-background: ${salusIntroVideo.portrait.background};
}
html[data-salus-intro=pending] { background: var(--salus-intro-background); }
html:is([data-salus-intro=pending], [data-salus-intro=revealing]) { overflow: hidden; overscroll-behavior: none; }
html[data-salus-intro=pending] body,
html[data-salus-intro=pending] body :not(.salus-intro, .salus-intro *) { visibility: hidden !important; }
html[data-salus-intro=pending] .route-content { transform: none !important; opacity: 1 !important; }
html[data-salus-intro=pending] .salus-intro {
  position: fixed; inset: 0; z-index: 9999; background: var(--salus-intro-background);
  visibility: visible; touch-action: none;
}
html[data-salus-intro=pending] .salus-intro-video:not([data-playing=true]) { visibility: hidden; }
`;

/** Decide before first paint, so session bypass and reduced motion never flash the intro. */
export const salusIntroBootScript = `(()=>{if(location.pathname!=="/"||matchMedia("(prefers-reduced-motion: reduce)").matches)return;try{if(sessionStorage.getItem("${salusMotion.sessionKey}"))return;}catch{}document.documentElement.dataset.salusIntro="pending";window.__salusIntroGuard=setTimeout(()=>{document.documentElement.dataset.salusIntro="ready";dispatchEvent(new Event("salus:intro-timeout"));},${salusMotion.failSafeMs});})();`;
