"use client";
import Link from "next/link";
import { SalusArtwork } from "./salus/SalusArtwork";
import { useEffect, useRef, useState } from "react";
import { practices } from "../app/data";
export default function PracticeScene() {
  const wrap = useRef<HTMLElement>(null),
    gavel = useRef<HTMLImageElement>(null),
    block = useRef<HTMLImageElement>(null),
    shadow = useRef<HTMLDivElement>(null),
    cards = useRef<(HTMLDivElement | null)[]>([]),
    [active, setActive] = useState(0);
  useEffect(() => {
    let ctx: ReturnType<typeof import("gsap").gsap.context> | undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;
    let disposed = false;
    Promise.all([
      import("gsap"),
      import("gsap/ScrollTrigger"),
      gavel.current!.decode(),
      block.current!.decode(),
    ]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        const getContact = () => {
          const b = block.current!,
            g = gavel.current!;
          return {
            x:
              b.offsetLeft +
              b.clientWidth * 0.5 -
              (g.offsetLeft + g.clientWidth * 0.24),
            y:
              b.offsetTop +
              b.clientHeight * 0.27 -
              (g.offsetTop + g.clientHeight * 0.74),
          };
        };
        let contact = getContact();
        const gap = Math.min(105, window.innerHeight * 0.14);
        gsap.set(gavel.current, {
          x: contact.x,
          y: contact.y - gap,
          rotation: -9,
        });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: wrap.current,
            start: "top top",
            end: () => "+=" + Math.round(window.innerHeight * 5.2),
            scrub: true,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onRefresh: () => {
              contact = getContact();
            },
            onUpdate: (self) =>
              setActive(Math.min(4, Math.floor(self.progress * 4 + 0.0001))),
          },
        });
        for (let i = 0; i < 4; i++) {
          const at = i * 2;
          tl.to(
            gavel.current,
            { y: () => contact.y, rotation: 0, duration: 0.65 },
            at,
          )
            .to(
              shadow.current,
              { scale: 1.4, opacity: 0.78, duration: 0.65 },
              at,
            )
            .to(block.current, { y: 4, duration: 0.07 }, at + 0.65)
            .to(
              cards.current[i],
              { opacity: 0, y: -16, duration: 0.18, pointerEvents: "none" },
              at + 0.66,
            )
            .to(
              cards.current[i + 1],
              { opacity: 1, y: 0, duration: 0.27, pointerEvents: "auto" },
              at + 0.87,
            )
            .to(block.current, { y: 0, duration: 0.14 }, at + 0.72)
            .to(
              gavel.current,
              { y: () => contact.y - gap, rotation: -9, duration: 0.68 },
              at + 0.76,
            )
            .to(
              shadow.current,
              { scale: 1, opacity: 0.22, duration: 0.68 },
              at + 0.76,
            );
        }
      }, wrap);
    });
    return () => {
      disposed = true;
      ctx?.revert();
    };
  }, []);
  return (
    <>
      <section
        className="practice-scene"
        ref={wrap}
        aria-label="Featured practice areas"
      >
        <div className="scene-kicker eyebrow">
          OUR EXPERTISE <span>SCROLL TO EXPLORE</span>
        </div>
        <div className="scene-inner">
          <div className="justice-panel">
            <SalusArtwork decorative={false} eager />
            <div className="justice-shade" />
            <span className="vertical-label">
              BALANCE · PERSPECTIVE · PURPOSE
            </span>
          </div>
          <div className="scene-right">
            <div className="gavel-assembly" aria-hidden="true">
              <img
                className="scene-gavel"
                src="/images/gavel.png"
                ref={gavel}
                alt=""
                loading="eager"
              />
              <div className="contact-shadow" ref={shadow} />
              <img
                className="scene-block"
                src="/images/block.png"
                ref={block}
                alt=""
                loading="eager"
              />
            </div>
            <div className="message-stack">
              {practices.map((p, i) => (
                <div
                  key={p.slug}
                  className="practice-message"
                  ref={(el) => {
                    cards.current[i] = el;
                  }}
                  style={{
                    opacity: i === 0 ? 1 : 0,
                    pointerEvents: i === 0 ? "auto" : "none",
                  }}
                >
                  <span className="eyebrow">
                    PRACTICE {String(i + 1).padStart(2, "0")}
                  </span>
                  <h2>{p.title}</h2>
                  <p>{p.teaser}</p>
                  <Link href={`/practice-areas/${p.slug}`}>
                    Explore practice <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              ))}
            </div>
            <div className="scene-progress">
              <span>{String(active + 1).padStart(2, "0")} / 05</span>
              <div className="progress-track">
                <div style={{ width: `${(active + 1) * 20}%` }} />
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="practice-static">
        <div className="eyebrow">OUR EXPERTISE</div>
        <h2>Practice areas</h2>
        {practices.map((p, i) => (
          <Link href={`/practice-areas/${p.slug}`} key={p.slug}>
            <span>{String(i + 1).padStart(2, "0")}</span>
            <strong>{p.title}</strong>
            <span>↗</span>
          </Link>
        ))}
      </section>
    </>
  );
}
