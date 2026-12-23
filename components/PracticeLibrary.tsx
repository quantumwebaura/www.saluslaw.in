"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { shelfBookManifest, officialPracticeBooks } from "../data/practice-book-manifest";
import { practiceDirectory } from "../app/practice-directory";
import FallbackPracticeBook from "./FallbackPracticeBook";
import PracticePdfViewer from "./PracticePdfViewer";
import { BOOK_PREVIEW_DURATION, BOOK_OPEN_DURATION, BOOK_RETURN_HOLD, BOOK_EXIT_DURATION, BOOK_DIALOG_CLOSE_DURATION } from "./book-motion";
import "../app/practice-book-textures.css";
import styles from "./practice-library.module.css";

// Styling seeds preserve the existing physical geometry, spacing and palette.
const colors = ["#34211B", "#1E1E1E", "#DCD8CF", "#34211B"];
const shelfBooks = shelfBookManifest.map((book, index) => ({
  ...book, id: String(book.id), shelfId: `book-${book.id}`, color: colors[index] ?? ["#34211B", "#DCD8CF", "#1E1E1E"][index % 3],
  summary: practiceDirectory.find(practice => practice.slug === book.slug)?.description ?? "",
}));
const shelfPractices = shelfBooks.filter(entry => officialPracticeBooks.some(book => book.id === Number(entry.id)));
const Shelf = dynamic(() => import("./BookshelfScene").then(module => module.NewsletterBookshelf), { ssr: false, loading: () => <div className="shelf-preparing" role="status">Preparing the reading shelf…</div> });
class ShelfBoundary extends Component<{ children: ReactNode; fallback: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
type Phase = "idle" | "presenting" | "preview" | "opening" | "details" | "closing" | "returning" | "shelving";
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function PracticeLibrary({ embedded = false, headingLevel }: { embedded?: boolean; headingLevel?: 1 | 2 }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const phaseRef = useRef<Phase>("idle");
  const activeId = useRef<string | null>(null);
  const coverHasClosed = useRef(false);
  const [previewStyle, setPreviewStyle] = useState<CSSProperties>({});
  const [enhanced, setEnhanced] = useState(false);
  const [closeSignal, setCloseSignal] = useState(0);
  const [request, setRequest] = useState<{ id: string; sequence: number }>();
  const dialog = useRef<HTMLDialogElement>(null);
  const display = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const requestSequence = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const active = shelfBooks.find(entry => entry.id === selectedId);
  const busy = phase !== "idle";
  const changePhase = useCallback((value: Phase) => { phaseRef.current = value; setPhase(value); }, []);
  const clearTimers = useCallback(() => { timers.current.forEach(clearTimeout); timers.current = []; }, []);
  const later = useCallback((callback: () => void, delay: number) => { timers.current.push(setTimeout(callback, delay)); }, []);
  useEffect(() => clearTimers, [clearTimers]);

  useEffect(() => {
    if (phase === "idle") trigger.current?.focus({ preventScroll: true });
  }, [phase]);
  const items = useMemo(() => shelfBooks.map(entry => ({
    id: entry.shelfId, slug: entry.slug, title: entry.title, date: entry.title, subtitle: entry.summary,
    color: entry.color, spineImage: entry.spineImage, coverImage: entry.coverImage, interactive: true,
  })), []);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1001px)");
    let near = false;
    const update = () => {
      if (!near) return;

      const canvas = document.createElement("canvas"), context = canvas.getContext("webgl2");
      setEnhanced(!!context);
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    };
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { near = true; update(); observer.disconnect(); }
    }, { rootMargin: "300px" });
    if (display.current) observer.observe(display.current);
    media.addEventListener("change", update);
    return () => { observer.disconnect(); media.removeEventListener("change", update); };
  }, []);

  const coverOpened = useCallback(() => {
    if (phaseRef.current !== "opening") return;
    changePhase("details");
    if (!dialog.current?.open) dialog.current?.showModal();
  }, [changePhase]);

  const previewReady = useCallback((id: string) => {
    if (activeId.current !== id || phaseRef.current !== "presenting") return;
    changePhase("preview");
    later(() => {
      if (activeId.current !== id || phaseRef.current !== "preview") return;
      changePhase("opening");
      // WebGL reports the actual hinge endpoint; the CSS fallback keeps its timer.
      if (!enhanced) later(coverOpened, reducedMotion() ? 0 : BOOK_OPEN_DURATION);
    }, reducedMotion() ? 0 : BOOK_PREVIEW_DURATION);
  }, [changePhase, later, enhanced, coverOpened]);

  useEffect(() => {
    if (phase !== "details" && phase !== "closing") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [phase]);

  const read = useCallback((id: string) => {
    if (phaseRef.current !== "idle") return;
    const focused = document.activeElement as HTMLElement;
    if (!trigger.current || focused?.matches(".bookshelf-stage,.spine-volume")) trigger.current = focused;
    const button = display.current?.querySelector<HTMLElement>(`#practice-${id}.spine-volume`);
    if (button) {
      const box = button.getBoundingClientRect();
      const stage = button.closest(".library-shelf-stage")!.getBoundingClientRect();
      const shelf = button.closest(".dimensional-shelf")!.getBoundingClientRect();
      const scale = Math.min(1.08, (stage.width - 24) / (box.height * .67), (shelf.height - 40) / box.height, innerHeight * .55 / box.height);
      setPreviewStyle({
        "--book-preview-x": `${stage.left + stage.width / 2 - box.left - box.height * .67 * scale / 2}px`,
        "--book-preview-y": `${shelf.top + shelf.height / 2 - box.top - box.height / 2}px`,
        "--book-preview-scale": scale,
      } as CSSProperties);
    }
    activeId.current = id;
    setSelectedId(id);
    changePhase("presenting");
  }, [changePhase]);

  const returned = useCallback(() => {
    if (phaseRef.current !== "shelving") return;
    activeId.current = null; setSelectedId(null); changePhase("idle");
  }, [changePhase]);

  const shelve = useCallback(() => {
    if (phaseRef.current !== "returning") return;
    changePhase("shelving");
    setRequest(undefined);
    setCloseSignal(value => value + 1);
    if (!enhanced) later(returned, reducedMotion() ? 0 : BOOK_EXIT_DURATION);
  }, [changePhase, enhanced, later, returned]);

  const coverClosed = useCallback(() => {
    coverHasClosed.current = true;
    shelve();
  }, [shelve]);

  const close = useCallback(() => {
    if (["idle", "closing", "returning", "shelving"].includes(phaseRef.current)) return;
    clearTimers();
    coverHasClosed.current = false;
    changePhase("closing");
    const reduced = reducedMotion();
    later(() => {
      dialog.current?.close();
      changePhase("returning");
      if (!enhanced) later(shelve, reduced ? 0 : BOOK_RETURN_HOLD);
      else if (coverHasClosed.current) shelve();
    }, reduced ? 0 : BOOK_DIALOG_CLOSE_DURATION);
  }, [changePhase, clearTimers, later, enhanced, shelve]);

  useEffect(() => {
    const cancel = (event: KeyboardEvent) => {
      if (event.key === "Escape" && ["presenting", "preview", "opening"].includes(phaseRef.current)) close();
    };
    window.addEventListener("keydown", cancel);
    return () => window.removeEventListener("keydown", cancel);
  }, [close]);

  const fallbackPresented = useCallback(() => { if (activeId.current) previewReady(activeId.current); }, [previewReady]);
  const fallback = <div className="dimensional-shelf" aria-label="Interactive dimensional book spines">
    <div className="dimensional-volumes">{shelfBooks.map(entry => <FallbackPracticeBook key={entry.id} entry={entry}
      selected={selectedId === entry.id && phase !== "shelving"} presenting={selectedId === entry.id && phase === "presenting"}
      opening={["opening", "details"].includes(phase)} busy={busy} preview={previewStyle} onSelect={() => read(entry.id)} onPresented={fallbackPresented}/>)}</div>

  </div>;

  const collection = <>
    <section id="practice-library" className={`reading-room ${styles.walnutBackground}`} aria-labelledby="library-heading" data-book-phase={phase}>
      <div className="reading-room-heading">
        <div>{(headingLevel ?? (embedded ? 2 : 1)) === 2 ? <h2 id="library-heading">Practice <em>Areas</em></h2> : <h1 id="library-heading">Practice <em>Areas</em></h1>}</div>
        <div className="practice-heading-copy"><p>Clarity, protection, and practical guidance.</p><span>Select a practice area to learn more.</span></div>
      </div>
      <div ref={display} className="reading-room-display">
        <div className="reading-room-books">
          <div className="collection-topline">
            {/* <span>Hover to explore · Select to open ↘</span> */}
            </div>
          <div className="library-shelf-stage">
            {enhanced ? <ShelfBoundary fallback={fallback} onFail={() => setEnhanced(false)}>
              <Shelf onReturnComplete={returned} items={items} height={420} closeSignal={closeSignal} selectionRequest={request} interactionLocked={busy} opening={["opening", "details"].includes(phase)}
                closing={phase === "closing" || phase === "returning"} onCoverOpened={coverOpened} onCoverClosed={coverClosed}
                onSelect={item => { const entry = shelfBooks.find(entry => entry.shelfId === item.id); if (entry) read(entry.id); }}
                onPreviewReady={item => { const entry = shelfBooks.find(entry => entry.shelfId === item.id); if (entry) previewReady(entry.id); }}
                />
              <nav className="shelf-editions" aria-label="Choose a library volume">{shelfPractices.map((entry, index) => <button type="button" id={`practice-${entry.id}`} key={entry.id} disabled={busy} aria-haspopup="dialog" onClick={event => { trigger.current = event.currentTarget; setRequest({ id: entry.shelfId, sequence: ++requestSequence.current }); }}><span>0{index + 1}</span>{entry.title}<span aria-hidden="true">↗</span></button>)}</nav>
            </ShelfBoundary> : fallback}
          </div>
        </div>

      </div>
      <div className="reading-room-footnote"><span className="eyebrow">Legal guidance</span><p>Professional and approachable legal representation, advice, and consultancy.</p></div>
    </section>
    <dialog ref={dialog} className="reading-dialog reading-dialog--pdf" data-closing={phase === "closing" || undefined} aria-label="Practice area document viewer" onCancel={event => { event.preventDefault(); close(); }} onClick={event => { if (event.target === event.currentTarget) close(); }}>
      {active && <><div className="reading-toolbar"><button className="close-reading" type="button" onClick={close} autoFocus>← Back to Practice Areas</button><Image className="reading-toolbar-logo" src="/brand/logo/Salus-Law-Logo-SVG/Word Mark Brown.svg" alt="SALUS LAW" width={235} height={67} /><span className="eyebrow">SALUS LAW / Practice Areas</span></div><PracticePdfViewer key={active.id} title={active.title} pdfUrl={active.pdfUrl} /></>}
    </dialog>
  </>;
  return embedded ? collection : <main className="library-page">{collection}</main>;
}
