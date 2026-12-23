"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import "./hero-carousel.css";

const slides = [
  { lines: ["Protection,", "in its most", "considered form."], summary: <>Clear counsel. Thoughtful representation.<br />Confidence at every step.</>, cta: "Explore our practice areas", href: "/practice-areas", image: "/cinematic/lady-justice.webp", width: 980, height: 1536, alt: "Lady Justice holding her sword and balanced scales" },
  { lines: [], summary: <>Experienced minds. Thoughtful counsel.<br />A shared commitment to every client we represent.</>, cta: "Meet Our Team", href: "/about", image: "/images/hero-legal-team.png", width: 736, height: 736, alt: "Black-and-white portrait of a legal team" },
];

export default function HeroCarousel() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [reset, setReset] = useState(0);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    const experience = root.current?.closest(".salus-experience");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const syncIntro = () => setReady(document.documentElement.dataset.salusIntro === "ready");
    const syncMotion = () => setReduced(motion.matches);
    const syncVisibility = () => setVisible(!document.hidden);
    const introObserver = new MutationObserver(syncIntro);
    introObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-salus-intro"] });
    let onScreen = true;
    const syncScreen = () => setVisible(!document.hidden && onScreen);
    const viewportObserver = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; syncScreen(); });
    if (experience) viewportObserver.observe(experience);
    syncIntro(); syncMotion(); syncVisibility();
    document.addEventListener("visibilitychange", syncScreen);
    motion.addEventListener("change", syncMotion);
    return () => {
      introObserver.disconnect(); viewportObserver.disconnect();
      document.removeEventListener("visibilitychange", syncScreen);
      motion.removeEventListener("change", syncMotion);
    };
  }, []);

  const playing = ready && visible && !reduced;
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setActive(value => (value + 1) % slides.length), 5000);
    return () => window.clearTimeout(timer);
  }, [active, reset, playing]);

  const select = (index: number) => { setActive(index); setReset(value => value + 1); };
  return <div ref={root} className="salus-hero-scene salus-hero-carousel" role="region" aria-roledescription="carousel" aria-label="The art of protection" data-slide={active + 1} data-playing={playing}
    onKeyDown={event => { if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); select((active + 1) % slides.length); } }}>
    <motion.div className="salus-team-background" aria-hidden="true" initial={false} animate={{ opacity: active === 1 ? 1 : 0 }} transition={{ duration: reduced ? 0 : .8, ease: [.22, 1, .36, 1] }}><Image src="/images/hero-legal-team.png" alt="" fill preload sizes="100vw" /></motion.div>
    <div className="salus-hero-grid" aria-hidden="true"><span>Continuity / 01</span></div>
    <div className="salus-hero-light" aria-hidden="true" />
    <div className="salus-sculpture-depth"><div className="salus-sculpture-pointer"><div className="salus-carousel-images">
      {slides.slice(0, 1).map((slide, index) => <motion.div key={slide.image} className={`salus-carousel-image ${index === active ? "is-active" : ""}`} aria-hidden={index !== active}
        initial={false} animate={{ opacity: index === active ? 1 : 0, x: reduced || index === active ? 0 : 14 }}
        transition={{ duration: reduced ? 0 : .8, ease: [.22, 1, .36, 1] }}>
        <Image src={slide.image} alt={slide.alt} width={slide.width} height={slide.height} preload sizes="(max-width: 760px) 70vw, 34vw" className={index === 0 ? "salus-carousel-justice" : "salus-carousel-team"} />
      </motion.div>)}
    </div></div></div>
    <div className="salus-hero-vignette" aria-hidden="true" />
    <div className="salus-hero-kicker" data-hero-reveal><span className="eyebrow">The art of protection</span><span>Rooted in an enduring idea.<br />Considered for the world today.</span></div>
    <div className="salus-hero-headline salus-carousel-copy">
      {slides.slice(0, 1).map((slide, index) => {
        const Heading = index === 0 ? "h1" : "h2";
        return <motion.div key={slide.href} className={`salus-carousel-panel salus-carousel-headline-panel ${index === active ? "is-active" : ""}`} aria-hidden={index !== active} inert={index !== active}
          initial={false} animate={{ opacity: index === active ? 1 : 0, y: reduced || index === active ? 0 : -10 }}
          transition={{ duration: reduced ? 0 : .6, ease: [.22, 1, .36, 1], delay: reduced || index !== active ? 0 : .1 }}>
          <Heading tabIndex={-1} aria-label={slide.lines.join(" ")}>
            {slide.lines.map((line, lineIndex) => <span key={line} className={`salus-hero-line ${lineIndex === 1 ? "salus-hero-line-italic" : ""}`}><span data-hero-reveal>{line}</span></span>)}
          </Heading>
        </motion.div>;
      })}
    </div>
    <div className="salus-carousel-bottom-stack">
      {slides.map((slide, index) => <div key={slide.href} className={`salus-hero-bottom-content salus-carousel-panel ${index === active ? "is-active" : ""}`} aria-hidden={index !== active} inert={index !== active}>
        <p className="salus-hero-summary" data-hero-reveal>{slide.summary}</p>
        <div className="salus-hero-actions" data-hero-reveal><Link className="salus-hero-cta" href={slide.href}><span>{slide.cta}</span><span className="salus-cta-arrow" aria-hidden="true">↗</span></Link>{index === 0 && <Link className="salus-hero-about" href="/about">Discover SALUS LAW <span aria-hidden="true">↗</span></Link>}</div>
      </div>)}
    </div>
    <div className="salus-hero-footer">
      <a className="salus-hero-scroll" href="#introduction" data-hero-reveal><span className="salus-scroll-track" aria-hidden="true"><i /></span>Explore the firm <span aria-hidden="true">↓</span></a>
      <div className="salus-carousel-controls" data-hero-reveal>
        <span className="salus-carousel-count" aria-hidden="true">0{active + 1} / 02</span>
        <div className="salus-carousel-selectors" aria-label="Choose a hero slide">{slides.map((slide, index) => <button key={slide.href} type="button" aria-label={`Show slide ${index + 1}: ${index === 0 ? "Protection" : "Our team"}`} aria-pressed={active === index} onClick={() => select(index)}><span className="salus-carousel-progress" key={`${reset}-${active}-${playing}`} /></button>)}</div>
      </div>
      <p className="salus-hero-index-meta" data-hero-reveal>Safety. Welfare. Protection.<span>A legacy of meaning. A modern perspective.</span></p>
    </div>
    <span className="salus-sr-only" aria-live={playing ? "off" : "polite"}>Slide {active + 1} of 2: {active === 0 ? "Protection" : "Our team"}</span>
  </div>;
}
