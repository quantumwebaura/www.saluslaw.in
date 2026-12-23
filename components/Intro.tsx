"use client";

import { useEffect, useState } from "react";

export default function Intro() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setShow(false);
      return;
    }

    const timeout = window.setTimeout(() => setShow(false), 1400);
    const replay = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setShow(false);
        return;
      }
      setShow(true);
      window.setTimeout(() => setShow(false), 1400);
    };

    window.addEventListener("salus:replay-intro", replay);

    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("salus:replay-intro", replay);
    };
  }, []);

  if (!show) return null;

  return (
    <div className="intro" aria-label="Opening brand animation">
      <div className="intro-glow" />
      <div className="intro-wordmark" aria-live="polite">
        <span>SALUS</span>
        <small>LAW</small>
      </div>
    </div>
  );
}
