import type { gsap as Gsap } from "gsap";
import { salusMotion } from "./motion-config";

/** One shared-element handoff. Geometry is measured from the actual navbar image. */
export function createSalusIntroTimeline(gsap: typeof Gsap, scope: HTMLElement, onReveal: () => void, onComplete: () => void) {
  const intro = scope.querySelector<HTMLElement>(".salus-intro")!;
  const brand = intro.querySelector<HTMLElement>(".salus-intro-brand")!;
  const origin = intro.querySelector<HTMLElement>(".salus-intro-brand-origin")!;
  const destination = document.querySelector<HTMLElement>("[data-salus-brand]")!;
  const header = document.querySelectorAll(".site-header .nav, .site-header .header-caption, .site-header .menu-toggle");
  const { logoReveal, hold, move } = salusMotion.handoff;
  const movement = 0.1 + logoReveal + hold;
  const motion = { progress: 0 };
  let start: { left: number; top: number; width: number };
  let baseWidth = 1;
  let segmentProgress = 0;
  let moving = false;
  const position = () => {
    if (!moving) return;
    const target = destination.getBoundingClientRect();
    const p = Math.min(1, (motion.progress - segmentProgress) / Math.max(0.00001, 1 - segmentProgress));
    const x = start.left + (target.left - start.left) * p;
    const y = start.top + (target.top - start.top) * p;
    const scale = (start.width + (target.width - start.width) * p) / baseWidth;
    brand.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale})`;
  };
  const resize = () => {
    if (!moving) return;
    // Keep the current visual rectangle and retarget the remaining movement.
    // Resizing therefore changes the destination without jumping the moving logo.
    const current = brand.getBoundingClientRect();
    start = { left: current.left, top: current.top, width: current.width };
    segmentProgress = motion.progress;
    position();
  };
  const cleanup = () => {
    window.removeEventListener("resize", resize);
    window.visualViewport?.removeEventListener("resize", resize);
  };
  window.addEventListener("resize", resize);
  window.visualViewport?.addEventListener("resize", resize);
  const timeline = gsap.timeline({ defaults: { ease: "power2.inOut" }, onComplete: () => { cleanup(); onComplete(); } })
    .to(intro.querySelector(".salus-intro-media"), { autoAlpha: 0, duration: 0.7 }, 0)
    .fromTo(brand, { autoAlpha: 0 }, { autoAlpha: 1, duration: logoReveal }, 0.1)
    .to(intro.querySelector(".salus-intro-skip"), { autoAlpha: 0, duration: 0.25 }, 0.7)
    .call(() => {
      const box = origin.getBoundingClientRect();
      start = { left: box.left, top: box.top, width: box.width };
      baseWidth = box.width;
      Object.assign(brand.style, { position: "fixed", left: "0px", top: "0px", width: `${baseWidth}px`, translate: "none", transformOrigin: "0 0" });
      moving = true;
      position();
      onReveal();
    }, [], movement)
    .to(motion, { progress: 1, duration: move, ease: "power3.inOut", onUpdate: position }, movement)
    .to(brand.querySelector(".salus-intro-brand-ivory"), { opacity: 0, duration: 0.35 }, movement + 0.6)
    .to(brand.querySelector(".salus-intro-brand-brown"), { opacity: 1, duration: 0.35 }, movement + 0.6)
    .to(intro.querySelector(".salus-intro-surface"), { autoAlpha: 0, duration: 0.85 }, movement)
    .fromTo(scope.querySelectorAll("[data-hero-reveal]"), { autoAlpha: 0, y: 30 },
      { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.035, immediateRender: false, clearProps: "opacity,visibility,transform" }, movement + 0.05)
    .fromTo(header, { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.5, stagger: 0.04, immediateRender: false, clearProps: "opacity,visibility" }, movement + 0.18)
    .call(() => {
      // Both rectangles use the same approved SVG: a same-frame visibility swap
      // needs neither an opacity crossfade nor independent symbol/text transforms.
      position();
      intro.dataset.landed = "true";
      brand.style.visibility = "hidden";
      moving = false;
    }, [], movement + move);
  return { timeline, cleanup };
}
