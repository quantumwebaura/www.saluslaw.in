"use client";

import { useEffect, useRef, useState } from "react";
import type { gsap as Gsap } from "gsap";
import SalusIntro from "./SalusIntro";
import HeroCarousel from "./HeroCarousel";
import { salusIntroVideo, salusMotion } from "./motion-config";
import { attachVideoBackground } from "./video-background";

// The small pre-hydration guard also recovers if the animation chunk cannot load.
declare global {
  interface Window { __salusIntroGuard?: number; __salusIntroSeen?: boolean }
}

export default function SalusHero() {
  const root = useRef<HTMLElement>(null);
  const [introMounted, setIntroMounted] = useState(true);
  const skip = useRef<() => void>(() => {});
  const ended = useRef<() => void>(() => {});
  const failed = useRef<() => void>(() => {});
  const shouldPlayIntro = useRef<boolean | null>(null);

  useEffect(() => {
    const scope = root.current;
    if (!scope) return;
    const intro = scope.querySelector<HTMLElement>(".salus-intro");
    const video = intro?.querySelector<HTMLVideoElement>("video");
    const canvas = intro?.querySelector<HTMLCanvasElement>("canvas");
    if (!intro || !video || !canvas) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    shouldPlayIntro.current ??= !window.__salusIntroSeen && document.documentElement.dataset.salusIntro === "pending";
    const playIntro = shouldPlayIntro.current;
    let disposed = false;
    let finished = false;
    let fading = false;
    let context: ReturnType<typeof Gsap.context> | undefined;
    let removeInteractions = () => {};
    let removeVideoBackground = () => {};
    const lockedElements: Array<{ node: HTMLElement; inert: boolean }> = [];
    const previousOverflow = document.body.style.overflow;
    const previousPadding = document.body.style.paddingRight;
    let scrollLocked = false;
    let markFrame = 0;
    let fadeFallback = 0;
    let startPlayback = () => {};
    const release = () => {
      if (scrollLocked) {
        document.body.style.overflow = previousOverflow;
        document.body.style.paddingRight = previousPadding;
        scrollLocked = false;
      }
      lockedElements.forEach(({ node, inert }) => { node.inert = inert; });
      lockedElements.length = 0;
    };
    const clearGuard = () => {
      if (window.__salusIntroGuard) window.clearTimeout(window.__salusIntroGuard);
      delete window.__salusIntroGuard;
    };
    const dismiss = (reason: string, focus = false) => {
      if (disposed || finished) return;
      finished = true;
      window.clearTimeout(fadeFallback);
      if (playIntro) {
        window.__salusIntroSeen = true;
        try { sessionStorage.setItem(salusMotion.sessionKey, "1"); } catch { /* Storage is optional. */ }
      }
      clearGuard();
      video.pause();
      document.documentElement.dataset.salusIntro = "ready";
      scope.dataset.introState = reason;
      if (reason !== "complete") {
        scope.dataset.introBypass = "true";
        const targets = [...scope.querySelectorAll<HTMLElement>("[data-hero-reveal]"),
          ...document.querySelectorAll<HTMLElement>(".site-header .brand, .site-header .nav, .site-header .header-caption, .site-header .menu-toggle")];
        targets.forEach(node => { node.style.removeProperty("opacity"); node.style.removeProperty("visibility"); node.style.removeProperty("transform"); });
      }
      scope.dataset.artReady = "true";
      scope.dataset.ambientPaused = String(document.hidden || media.matches);
      intro.setAttribute("aria-hidden", "true");
      intro.style.visibility = "hidden";
      removeVideoBackground();
      release();
      setIntroMounted(false);
      if (focus || intro.contains(document.activeElement)) scope.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
    };
    const timeout = () => dismiss("timeout-fallback");
    const reduced = () => {
      if (media.matches && !finished) dismiss("reduced-motion");
    };
    skip.current = () => dismiss("skipped", true);
    ended.current = () => {
      if (disposed || finished || fading) return;
      fading = true;
      scope.dataset.introState = "fading";
      document.documentElement.dataset.salusIntro = "revealing";
      intro.dataset.fading = "true";
      fadeFallback = window.setTimeout(() => dismiss("complete"), 800);
    };
    failed.current = () => dismiss("video-fallback");
    const finishFade = (event: TransitionEvent) => {
      if (fading && event.target === intro && event.propertyName === "opacity") dismiss("complete");
    };
    intro.addEventListener("transitionend", finishFade);
    window.addEventListener("salus:intro-timeout", timeout);
    media.addEventListener("change", reduced);

    if (playIntro) {
      document.documentElement.dataset.salusIntro = "pending";
      markFrame = requestAnimationFrame(() => { window.__salusIntroSeen = true; });
      scope.dataset.introState = "playing";
      scope.dataset.ambientPaused = "true";
      intro.setAttribute("aria-hidden", "false");
      intro.style.removeProperty("visibility");
      delete intro.dataset.fading;
      delete video.dataset.playing;
      const gap = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = "hidden";
      if (gap > 0) document.body.style.paddingRight = gap + "px";
      scrollLocked = true;
      document.querySelectorAll<HTMLElement>(".site-header, .footer, main > section:not(.salus-experience), .salus-hero-scene").forEach(node => {
        lockedElements.push({ node, inert: node.inert }); node.inert = true;
      });
      intro.focus({ preventScroll: true });
      clearGuard();
      window.__salusIntroGuard = window.setTimeout(timeout, salusMotion.failSafeMs);
      if (media.matches) dismiss("reduced-motion");
      else {
        removeVideoBackground = attachVideoBackground(canvas, video);
        video.muted = true;
        // The portrait clip preserves the intended framing on narrow tablets too.
        video.src = window.matchMedia(salusIntroVideo.portraitQuery).matches
          ? salusIntroVideo.portrait.src
          : salusIntroVideo.landscape.src;
        startPlayback = () => {
          if (disposed || finished || video.dataset.playing === "true" || !video.paused) return;
          void video.play().catch(error => {
            if (!disposed && !finished && error?.name !== "AbortError") dismiss("autoplay-fallback");
          });
        };
        video.addEventListener("canplay", startPlayback, { once: true });
        video.load();
        if (video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) startPlayback();
      }
    } else dismiss("navigation-bypass");

    void import("gsap").then(({ gsap }) => {
      if (disposed) return;
      context = gsap.context(() => {
        if (media.matches) return;
        const pointer = scope.querySelector<HTMLElement>(".salus-sculpture-pointer")!;
        const depth = scope.querySelector<HTMLElement>(".salus-sculpture-depth")!;
        const lines = scope.querySelector<HTMLElement>(".salus-hero-grid")!;
        const copy = scope.querySelector<HTMLElement>(".salus-hero-headline")!;
        const cta = scope.querySelector<HTMLElement>(".salus-hero-cta")!;
        const light = scope.querySelector<HTMLElement>(".salus-hero-light")!;
        const options = { duration: salusMotion.pointer.returnSeconds, ease: "power3.out" };
        const sculptureX = gsap.quickTo(pointer, "x", options);
        const sculptureY = gsap.quickTo(pointer, "y", options);
        const lightPosition = gsap.quickTo(pointer, "--salus-light-x", options);
        const linesX = gsap.quickTo(lines, "x", options);
        const linesY = gsap.quickTo(lines, "y", options);
        const lightX = gsap.quickTo(light, "x", options);
        const scrollY = gsap.quickTo(depth, "y", { duration: 0.8, ease: "power2.out" });
        const scrollScale = gsap.quickTo(depth, "scale", { duration: 0.8, ease: "power2.out" });
        const copyY = gsap.quickTo(copy, "y", { duration: 0.8, ease: "power2.out" });
        const ctaX = gsap.quickTo(cta, "x", { duration: 0.4, ease: "power2.out" });
        const ctaY = gsap.quickTo(cta, "y", { duration: 0.4, ease: "power2.out" });
        let inView = true;
        let frame = 0;
        const move = (event: PointerEvent) => {
          if (!inView || !finished || event.pointerType === "touch" || media.matches) return;
          const bounds = scope.getBoundingClientRect();
          const x = (event.clientX - bounds.left) / bounds.width - 0.5;
          const y = (event.clientY - bounds.top) / bounds.height - 0.5;
          sculptureX(x * salusMotion.pointer.travelPx); sculptureY(y * salusMotion.pointer.travelPx);
          lightPosition(50 + x * 24);
          linesX(-x * salusMotion.pointer.linePx); linesY(-y * salusMotion.pointer.linePx);
          lightX(x * 45);
        };
        const rest = () => { sculptureX(0); sculptureY(0); lightPosition(50); linesX(0); linesY(0); lightX(0); };
        const scroll = () => {
          if (frame || media.matches) return;
          frame = requestAnimationFrame(() => {
            frame = 0;
            if (!inView || !finished) return;
            const bounds = scope.getBoundingClientRect();
            const progress = Math.max(0, Math.min(1, -bounds.top / bounds.height));
            scrollY(progress * salusMotion.scroll.sculptureTravel);
            scrollScale(1 - progress * salusMotion.scroll.sculptureDepth);
            copyY(-progress * salusMotion.scroll.textTravel);
          });
        };
        const magnetic = (event: PointerEvent) => {
          if (!finished || event.pointerType === "touch" || media.matches) return;
          const bounds = cta.getBoundingClientRect();
          ctaX(Math.max(-5, Math.min(5, (event.clientX - bounds.left - bounds.width / 2) * 0.04)));
          ctaY(Math.max(-4, Math.min(4, (event.clientY - bounds.top - bounds.height / 2) * 0.08)));
        };
        const resetCta = () => { ctaX(0); ctaY(0); };
        const pauseAmbient = () => { scope.dataset.ambientPaused = String(!finished || !inView || document.hidden || media.matches); };
        const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; pauseAmbient(); }, { threshold: 0 });
        observer.observe(scope);
        scope.addEventListener("pointermove", move);
        scope.addEventListener("pointerleave", rest);
        window.addEventListener("scroll", scroll, { passive: true });
        cta.addEventListener("pointermove", magnetic);
        cta.addEventListener("pointerleave", resetCta);
        document.addEventListener("visibilitychange", pauseAmbient);
        media.addEventListener("change", pauseAmbient);
        removeInteractions = () => {
          observer.disconnect(); if (frame) cancelAnimationFrame(frame);
          scope.removeEventListener("pointermove", move); scope.removeEventListener("pointerleave", rest);
          window.removeEventListener("scroll", scroll);
          cta.removeEventListener("pointermove", magnetic); cta.removeEventListener("pointerleave", resetCta);
          document.removeEventListener("visibilitychange", pauseAmbient); media.removeEventListener("change", pauseAmbient);
        };
      }, scope);
    }).catch(() => { /* Ambient interaction is optional. */ });

    return () => {
      disposed = true;
      window.clearTimeout(fadeFallback);
      cancelAnimationFrame(markFrame);
      intro.removeEventListener("transitionend", finishFade);
      removeVideoBackground();
      video.pause();
      video.removeEventListener("canplay", startPlayback);
      removeInteractions();
      context?.revert();
      clearGuard(); release();
      delete document.documentElement.dataset.salusIntro;
      window.removeEventListener("salus:intro-timeout", timeout);
      media.removeEventListener("change", reduced);
      skip.current = () => {};
      ended.current = () => {};
      failed.current = () => {};
    };
  }, []);

  return <section ref={root} className="salus-experience" aria-label="SALUS LAW — the art of protection" data-intro-state="idle">
    {introMounted && <SalusIntro onSkip={() => skip.current()} onEnded={() => ended.current()} onError={() => failed.current()} />}
    <HeroCarousel />
  </section>;
}
