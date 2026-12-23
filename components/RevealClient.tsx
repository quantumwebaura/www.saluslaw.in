"use client";
import { useEffect } from "react";

/** Adds `.is-visible` to the first element matching `selector` when it enters the viewport. */
export default function RevealClient({ selector }: { selector: string }) {
  useEffect(() => {
    const el = document.querySelector(selector);
    if (!el) return;

    // If reduced-motion, just mark visible immediately
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("is-visible");
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-visible");
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [selector]);

  return null;
}
