"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import styles from "./MultiViewSculpture.module.css";

export type SculptureView = { src: string; angle: number };
const fallback = "/images/salus-heritage-goddess.png";
const alt = "Ivory Salus goddess holding a bowl with a serpent, beside a cherub on a complete marble pedestal";

// Share preload/decode work across section instances and Strict Mode effects.
const decoded = new Map<string, Promise<HTMLImageElement>>();
function preload(src: string) {
  let result = decoded.get(src);
  if (!result) {
    const image = new window.Image();
    image.src = src;
    result = image.decode().then(() => {
      if (!image.naturalWidth) throw new Error("Empty sculpture image");
      return image;
    });
    decoded.set(src, result);
  }
  return result;
}

/** Crossfades genuine views when supplied, otherwise uses automatic PNG perspective.
 * The perspective fallback adds depth without claiming to reveal unseen sides.
 */
export default function MultiViewSculpture({ className, views }: {
  className: string;
  views: readonly SculptureView[];
}) {
  const root = useRef<HTMLDivElement>(null);
  const base = useRef<HTMLImageElement>(null);
  const layers = useRef(new Map<string, HTMLImageElement>());
  const [ready, setReady] = useState<readonly SculptureView[]>([]);
  const [status, setStatus] = useState("awaiting-assets");

  useEffect(() => {
    let cancelled = false;
    if (views.length < 3 || views[0].angle !== 0 || views.at(-1)?.angle !== 0
      || !views.some(view => view.angle < 0) || !views.some(view => view.angle > 0)) return;
    // No frame is mounted or played until the entire sequence has decoded.
    Promise.all([...new Set(views.map(view => view.src))].map(preload))
      .then(() => { if (!cancelled) { setReady(views); setStatus("decoded"); } })
      .catch(() => { if (!cancelled) setStatus("asset-load-failed"); });
    return () => { cancelled = true; };
  }, [views]);

  useEffect(() => {
    const node = root.current;
    const image = base.current;
    if (!node || !image || ready.length) return;
    let cancelled = false;
    const media = gsap.matchMedia();
    void image.decode().then(() => {
      if (cancelled) return;
      media.add({
        motion: "(prefers-reduced-motion: no-preference)",
        desktop: "(min-width: 1001px)",
        mobile: "(max-width: 640px)",
      }, context => {
        if (!context.conditions?.motion) return;
        const mobile = context.conditions.mobile;
        const desktop = context.conditions.desktop;
        const turn = mobile ? 4 : desktop ? 12 : 8;
        const duration = mobile ? 3.5 : 3;
        // Use 30% of the spare clearance around the visible sculpture, with a
        // modest cap. Rotation supplies depth; translation stays secondary.
        const travel = () => Math.max(0, Math.min(40,
          (node.clientWidth - node.clientHeight * .45) / 2)) * .3 * (mobile ? .45 : 1);
        gsap.set(node, { transformOrigin: "50% 94%" });
        const timeline = gsap.timeline({ paused: true, repeat: -1,
          defaults: { duration, ease: "sine.inOut" } });
        const center = { rotationY: 0, rotationX: 0, x: 0, z: 0 };
        timeline
          .to(node, { rotationY: -turn, rotationX: mobile ? -.3 : -.8,
            x: () => -travel(), z: mobile ? -3 : -10 })
          .to(node, center)
          .to(node, { rotationY: turn, rotationX: mobile ? .3 : .8,
            x: travel, z: mobile ? -3 : -10 })
          .to(node, center);
        let visible = false;
        const update = () => {
          if (visible && !document.hidden) timeline.play();
          else timeline.pause();
        };
        const observer = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          update();
        });
        observer.observe(node);
        document.addEventListener("visibilitychange", update);
        return () => {
          observer.disconnect();
          document.removeEventListener("visibilitychange", update);
          timeline.kill();
        };
      });
    }).catch(() => {});
    return () => { cancelled = true; media.revert(); };
  }, [ready]);

  useEffect(() => {
    const node = root.current;
    if (!node || !ready.length) return;
    const imageLayers = layers.current;
    let cancelled = false;
    let observer: IntersectionObserver | undefined;
    let media: gsap.MatchMedia | undefined;
    let removeVisibility = () => {};
    // Decode the mounted DOM images too, before touching opacity.
    Promise.all([base.current!, ...imageLayers.values()].map(image => image.decode()))
      .then(() => {
        if (cancelled) return;
        const center = imageLayers.get(ready[0].src)!;
        gsap.set(center, { opacity: 1, zIndex: 1 });
        setStatus("ready");
        media = gsap.matchMedia();
        media.add("(prefers-reduced-motion: no-preference)", () => {
          const timeline = gsap.timeline({ paused: true, repeat: -1 });
          const duration = 12 / (ready.length - 1);
          for (let i = 1; i < ready.length; i++) {
            const previous = imageLayers.get(ready[i - 1].src)!;
            const next = imageLayers.get(ready[i].src)!;
            if (next === previous) continue;
            const time = (i - 1) * duration;
            timeline.set(previous, { zIndex: 1 }, time)
              .set(next, { opacity: 0, zIndex: 2 }, time)
              .to(next, { opacity: 1, duration, ease: "sine.inOut" }, time)
              .set(previous, { opacity: 0 }, time + duration);
          }
          let visible = false;
          const update = () => {
            if (visible && !document.hidden) timeline.play();
            else timeline.pause();
          };
          observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            update();
          });
          observer.observe(node);
          document.addEventListener("visibilitychange", update);
          removeVisibility = () => document.removeEventListener("visibilitychange", update);
          return () => { observer?.disconnect(); removeVisibility(); timeline.kill(); };
        });
      })
      .catch(() => { if (!cancelled) setStatus("asset-load-failed"); });
    return () => {
      cancelled = true;
      observer?.disconnect();
      removeVisibility();
      media?.revert();
      gsap.set([...imageLayers.values()], { clearProps: "opacity,zIndex" });
    };
  }, [ready]);

  return <div ref={root} className={`${className} ${styles.player}`} data-sculpture
    data-view-status={status} data-animation-mode={ready.length ? "multi-view" : "perspective"}>
    <Image ref={base} src={fallback} alt={alt} width={1536} height={1024}
      sizes="(max-width: 640px) 120vw, (max-width: 1000px) 90vw, 65vw"
      loading="eager" draggable={false} className={styles.base}
      onLoad={event => {
        const image = event.currentTarget;
        void image.decode().then(() => { image.style.visibility = "visible"; }).catch(() => {});
      }} />
    {[...new Set(ready.map(view => view.src))].map(src => <Image key={src} src={src}
      ref={image => { if (image) layers.current.set(src, image); else layers.current.delete(src); }}
      alt="" aria-hidden="true" width={1536} height={1024} unoptimized loading="eager"
      draggable={false} className={styles.view} />)}
  </div>;
}