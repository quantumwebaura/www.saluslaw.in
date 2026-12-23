"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav } from "../app/data";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = header.current;
    if (!node) return;
    let previousY = Math.max(0, window.scrollY);
    delete node.dataset.scrollHidden;

    const updateVisibility = () => {
      const y = Math.max(0, window.scrollY);
      if (y <= 100 || menu.current?.getAttribute("aria-expanded") === "true") {
        delete node.dataset.scrollHidden;
        previousY = y;
        return;
      }
      const delta = y - previousY;
      if (Math.abs(delta) < 5) return;
      previousY = y;
      node.toggleAttribute("data-scroll-hidden", delta > 0);
    };
    window.addEventListener("scroll", updateVisibility, { passive: true });
    return () => window.removeEventListener("scroll", updateVisibility);
  }, [pathname]);

  useEffect(() => {
    const node = header.current;
    const main = document.querySelector("#main-content main");
    // All routes reuse their existing hero / editorial page header. The sectors
    // page has no separate hero: its intro ends before the interactive gallery.
    const hero = main?.querySelector(".salus-experience, .page-header")
      ?? main?.querySelector(":scope > #sectors-and-industries > .form-note")
      ?? main?.querySelector("h1");
    if (!node) return;
    node.dataset.pastHero = "false";
    if (!hero) return;
    node.dataset.pastHero = String(hero.getBoundingClientRect().bottom <= 0);
    const observer = new IntersectionObserver(([entry]) => {
      node.dataset.pastHero = String(entry.boundingClientRect.bottom <= 0);
    }, { threshold: 0 });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); menu.current?.focus(); } };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open]);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("revealed"); observer.unobserve(entry.target); }
    }), { threshold: 0.08 });
    document.querySelectorAll("main > section:not(.salus-experience)").forEach(node => { node.classList.add("reveal"); observer.observe(node); });
    return () => observer.disconnect();
  }, [pathname]);
  return <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <header ref={header} className="site-header" data-home={pathname === "/" || undefined}>
      <Link className="brand" href="/" aria-label="SALUS LAW home" onClick={() => setOpen(false)}>
        <Image className="header-stacked-logo" data-salus-brand src="/brand/logo/Logo-cream.svg" alt="" width={617} height={201} preload />
        <Image className="header-horizontal-logo" src="/brand/logo/Logo-cream.svg" alt="" width={617} height={201} preload />
      </Link>
      <button ref={menu} className="menu-toggle" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>{open ? "Close −" : "Menu +"}</button>
      <nav id="main-nav" className={open ? "nav open" : "nav"} aria-label="Main navigation">
        {nav.map(([label,url]) => <Link key={url} href={url} aria-current={(url === "/" ? pathname === "/" : pathname.startsWith(url)) ? "page" : undefined} onClick={() => setOpen(false)}>{label}</Link>)}
      </nav>
    </header>
    <div id="main-content" tabIndex={-1} key={pathname} className="route-content">{children}</div>
    <footer className="footer">
      <div><Link href="/" aria-label="SALUS LAW home"><Image className="footer-brand" src="/brand/logo/Logo-cream.svg" alt="SALUS LAW" width={617} height={201} /></Link></div>
      <div className="footer-statement"><span className="eyebrow">Legal &amp; consulting firm</span><p>Clear advice.<br/>Practical guidance.<br/>A human approach.</p></div>
      <div className="footer-links">{nav.map(([label,url]) => <Link key={url} href={url}>{label}<span aria-hidden="true">↗</span></Link>)}</div>
      <div className="footer-bottom"><span></span> 
      <span>© 2026 SALUS LAW</span> 
      <a href="#main-content">Back to top ↑</a></div>
    </footer>
  </>;
}
