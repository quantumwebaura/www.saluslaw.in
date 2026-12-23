"use client";
import Image from "next/image";
import type { SyntheticEvent } from "react";

/** The original Salus photograph, isolated by a CSS silhouette, never reconstructed. */
export function SalusArtwork({ className = "", eager = false, decorative = true }: { className?: string; eager?: boolean; decorative?: boolean }) {
  const unavailable = (event: SyntheticEvent<HTMLImageElement>) => {
    event.currentTarget.style.visibility = "hidden";
    window.dispatchEvent(new Event("salus:art-unavailable"));
  };
  return <div className={`salus-artwork ${className}`} aria-hidden={decorative || undefined}>
    <div className="salus-artwork-reveal"><div className="salus-artwork-stone">
      <picture><source media="(max-width: 760px)" srcSet="/cinematic/salus-statue-mobile.webp" />
        <Image src="/cinematic/salus-statue.webp" alt={decorative ? "" : "Salus in marble, with a serpent around her arm and a small figure beside the intact pedestal"} width={1200} height={2009} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} sizes="(max-width: 760px) 70vw, 38vw" onError={unavailable} />
      </picture><span className="salus-artwork-light" aria-hidden="true" />
    </div></div>
  </div>;
}
