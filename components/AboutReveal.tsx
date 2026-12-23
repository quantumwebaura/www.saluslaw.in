"use client";

import { useEffect, useRef, type ReactNode } from "react";

export default function AboutReveal({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    const animations: Animation[] = [];
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target as HTMLElement;
        animations.push(element.animate(
          [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "translateY(0)" }],
          { duration: 650, delay: Number(element.dataset.delay || 0), easing: "ease-out", fill: "backwards" },
        ));
        observer.unobserve(element);
      }
    }, { threshold: .08 });
    root.current?.querySelectorAll("[data-about-reveal]").forEach(element => observer.observe(element));
    const stop = () => {
      if (motion.matches) { observer.disconnect(); animations.forEach(animation => animation.cancel()); }
    };
    motion.addEventListener("change", stop);
    return () => { observer.disconnect(); animations.forEach(animation => animation.cancel()); motion.removeEventListener("change", stop); };
  }, []);
  return <div ref={root}>{children}</div>;
}
