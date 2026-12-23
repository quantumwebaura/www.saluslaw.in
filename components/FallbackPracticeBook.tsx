"use client";
import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";
import { BOOK_ENTER_DURATION } from "./book-motion";

function ImageFace({ src, onReady, spine = false }: { src: string; onReady?: () => void; spine?: boolean }) {
  const [loaded, setLoaded] = useState(false);
  return <span className={`book-image-face${spine ? " book-image-face--spine" : ""}`} style={{ opacity: loaded ? 1 : 0 }}>
    <Image fill unoptimized src={src} alt="" sizes="220px"
      onLoad={() => { setLoaded(true); onReady?.(); }}
      onError={event => { event.currentTarget.style.visibility = "hidden"; onReady?.(); }}/>
  </span>;
}

interface FallbackBookProps {
  entry: { id: string; slug: string; title: string; color: string; spineImage: string; coverImage: string };
  selected: boolean;
  presenting: boolean;
  busy: boolean;
  opening: boolean;
  preview: CSSProperties;
  onSelect: () => void;
  onPresented: () => void;
}

/** Accessible CSS volume: its cover remains attached to the physical side face. */
export default function FallbackPracticeBook({ entry, selected, presenting, busy, opening, preview, onSelect, onPresented }: FallbackBookProps) {
  const [resolvedCover, setResolvedCover] = useState("");
  const coverReady = !entry.coverImage || resolvedCover === entry.coverImage;
  useEffect(() => {
    if (!presenting || !coverReady) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(onPresented, reduced ? 0 : BOOK_ENTER_DURATION);
    return () => clearTimeout(timer);
  }, [presenting, coverReady, onPresented]);
  return <button id={`practice-${entry.id}`} type="button"
    className={`spine-volume${entry.color === "#DCD8CF" ? " is-ivory" : ""}${selected ? " is-selected has-cover-preview" : ""}`}
    style={{ backgroundColor: entry.color, ...preview }}
    aria-label={`Open Practice: ${entry.title}`} aria-haspopup="dialog" disabled={busy} onClick={onSelect}>
    {entry.spineImage && <ImageFace key={entry.spineImage} src={entry.spineImage} spine/>}
    <span className={`fallback-cover-hinge${opening ? " is-open" : ""}`} aria-hidden="true">
      <span className="fallback-book-cover">
        {entry.coverImage && <ImageFace key={entry.coverImage} src={entry.coverImage} onReady={() => setResolvedCover(entry.coverImage)}/>}
      </span>
    </span>
  </button>;
}
