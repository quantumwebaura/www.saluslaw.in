"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { disclaimerCopy, disclaimerSessionKey } from "../data/legal-disclaimer";
import styles from "./LegalDisclaimer.module.css";

export default function LegalDisclaimer() {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const accepted = useRef(false);
  const deadline = useRef<number | null>(null);
  const showDialog = useRef<() => void>(() => {});
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [declined, setDeclined] = useState(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const node = dialog.current!;
    let previousFocus: HTMLElement | null = null;
    let unlock: (() => void) | undefined;
    let focusFrame = 0;
    try { accepted.current ||= sessionStorage.getItem(disclaimerSessionKey) === "1"; } catch { /* In-memory acceptance still works when storage is unavailable. */ }
    showDialog.current = () => {
      if (accepted.current || node.open) return;
      previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const overflow = document.body.style.overflow;
      const padding = document.body.style.paddingRight;
      const gap = innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = "hidden";
      if (gap > 0) document.body.style.paddingRight = `${gap}px`;
      unlock = () => {
        document.body.style.overflow = overflow;
        document.body.style.paddingRight = padding;
      };
      node.showModal(); // Native top layer, background inertness and focus containment.
      content.current?.focus({ preventScroll: true });
    };
    const restoreFocus = () => {
      if (node.open) return;
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
      // A route change or the existing carousel can remove/hide the old target.
      if (!previousFocus?.isConnected || document.activeElement !== previousFocus || document.activeElement === document.body) {
        document.getElementById("main-content")?.focus({ preventScroll: true });
      }
    };
    const restore = () => {
      // A close event queued by Strict Mode cleanup may arrive after reopening.
      if (node.open) return;
      unlock?.(); unlock = undefined;
      // Let native dialog closing finish before restoring focus.
      cancelAnimationFrame(focusFrame);
      focusFrame = requestAnimationFrame(restoreFocus);
    };
    node.addEventListener("close", restore);
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
      node.removeEventListener("close", restore);
      if (node.open) node.close();
      cancelAnimationFrame(focusFrame);
      unlock?.();
      if (previousFocus) restoreFocus();
      showDialog.current = () => {};
    };
  }, []);

  useEffect(() => {
    let timer = 0;
    let frame = 0;
    let paintFrame = 0;
    const schedule = () => {
      if (accepted.current || timer || frame || paintFrame || dialog.current?.open) return;
      if (pathname !== "/") { showDialog.current(); return; }
      // Observe the existing completion signal; never change or replay the intro.
      if (document.documentElement.dataset.salusIntro !== "ready") return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        paintFrame = requestAnimationFrame(() => {
          paintFrame = 0;
          deadline.current ??= performance.now() + 4000;
          timer = window.setTimeout(() => showDialog.current(), Math.max(0, deadline.current - performance.now()));
        });
      });
    };
    const observer = new MutationObserver(schedule);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-salus-intro"] });
    schedule();
    return () => {
      observer.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(paintFrame);
    };
  }, [pathname]);

  const agree = () => {
    if (accepted.current) return;
    accepted.current = true;
    try { sessionStorage.setItem(disclaimerSessionKey, "1"); } catch { /* Keep acceptance in memory for this app lifetime. */ }
    setClosing(true);
    closeTimer.current = setTimeout(() => {
      dialog.current?.close();
      setClosing(false);
    }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 180);
  };

  return <dialog ref={dialog} className={styles.dialog} data-closing={closing || undefined}
    aria-labelledby="legal-disclaimer-title" onCancel={event => event.preventDefault()}
    onKeyDown={event => {
      if (event.key !== "Tab") return;
      const controls = event.currentTarget.querySelectorAll<HTMLElement>('button, [tabindex="0"]');
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first?.focus();
      } else if (document.activeElement === event.currentTarget) {
        event.preventDefault(); (event.shiftKey ? last : first)?.focus();
      }
    }}>
    <header className={styles.header}>
      <Image src="/brand/logo/Logo-brown.svg" alt="SALUS LAW" width={617} height={201} className={styles.logo} />
      <h2 id="legal-disclaimer-title">Legal Disclaimer</h2>
    </header>
    <div className={styles.contentFrame}>
      <div ref={content} tabIndex={0} role="region" aria-label={declined ? "Acknowledgement required" : "Legal disclaimer text"} className={styles.content}>
        {declined ? <p>Acknowledgement of the legal disclaimer is required to continue browsing SALUS LAW.</p> : <>
          {disclaimerCopy.introduction.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          <p>By choosing to continue, the visitor acknowledges and confirms that:</p>
          <ol>{disclaimerCopy.acknowledgements.map(item => <li key={item}>{item}</li>)}</ol>
          <p>{disclaimerCopy.confirmation}</p>
        </>}
      </div>
    </div>
    <footer className={styles.actions}>
      {declined ? <button onClick={() => { setDeclined(false); content.current?.scrollTo(0, 0); content.current?.focus(); }}>Review Disclaimer Again</button> : <>
        <button onClick={agree}>I Agree</button>
        <button className={styles.secondary} onClick={() => { setDeclined(true); content.current?.scrollTo(0, 0); content.current?.focus(); }}>Decline</button>
      </>}
    </footer>
  </dialog>;
}
