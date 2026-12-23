"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";

const MIN_ZOOM = 0.75;
const MAX_ZOOM = 2;
const ZOOM_STEP = 0.25;
const PAGE_TURN_DURATION = 620;
type Turn = { direction: "forward" | "backward"; target: number };

function PdfPage({ document, pageNumber, zoom, onReady }: { document: PDFDocumentProxy; pageNumber: number; zoom: number; onReady: (page: number) => void }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [page, setPage] = useState<PDFPageProxy>();
  const [availableWidth, setAvailableWidth] = useState(0);

  useEffect(() => {
    let active = true;
    document.getPage(pageNumber).then(value => { if (active) setPage(value); });
    return () => { active = false; };
  }, [document, pageNumber]);

  useEffect(() => {
    const element = wrapper.current;
    if (!element) return;
    const resize = new ResizeObserver(entries => setAvailableWidth(entries[0]?.contentRect.width ?? 0));
    resize.observe(element);
    return () => resize.disconnect();
  }, []);

  useEffect(() => {
    const target = canvas.current;
    if (!page || !target || !availableWidth) return;
    const unscaled = page.getViewport({ scale: 1 });
    const fitScale = Math.min(1.45, Math.max(0.1, (availableWidth - 92) / unscaled.width));
    const viewport = page.getViewport({ scale: fitScale * zoom });
    const outputScale = Math.min(window.devicePixelRatio || 1, 2);
    const context = target.getContext("2d");
    if (!context) return;
    target.width = Math.floor(viewport.width * outputScale);
    target.height = Math.floor(viewport.height * outputScale);
    target.style.width = `${viewport.width}px`;
    target.style.height = `${viewport.height}px`;
    const renderTask = page.render({ canvas: target, canvasContext: context, viewport, transform: outputScale === 1 ? undefined : [outputScale, 0, 0, outputScale, 0, 0] });
    renderTask.promise.then(() => onReady(pageNumber)).catch(() => undefined);
    return () => { renderTask.cancel(); };
  }, [availableWidth, onReady, page, pageNumber, zoom]);

  return <div ref={wrapper} className="practice-pdf-page"><canvas ref={canvas} aria-label={`Page ${pageNumber}`} /></div>;
}

export default function PracticePdfViewer({ title, pdfUrl }: { title: string; pdfUrl: string }) {
  const [document, setDocument] = useState<PDFDocumentProxy>();
  const [error, setError] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [turn, setTurn] = useState<Turn>();
  const [readyPages, setReadyPages] = useState<Set<number>>(() => new Set());
  const turnTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pagesViewport = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const documentUrl = pdfUrl.trim();
    if (!documentUrl) return;

    let active = true;
    let loadingTask: ReturnType<typeof import("pdfjs-dist")["getDocument"]> | undefined;
    import("pdfjs-dist/webpack.mjs").then(pdfjs => {
      if (!active) return;
      const task = pdfjs.getDocument({ url: documentUrl });
      loadingTask = task;
      return task.promise;
    }).then(value => {
      if (!active || !value) return;
      setDocument(value);
    }).catch(() => { if (active) setError(true); });
    return () => {
      active = false;
      loadingTask?.destroy();
    };
  }, [pdfUrl]);

  useEffect(() => () => clearTimeout(turnTimer.current), []);

  useLayoutEffect(() => {
    if (pagesViewport.current) pagesViewport.current.scrollTop = 0;
  }, [currentPage]);

  const pageWindow = useMemo(() => {
    if (!document) return [];
    return [currentPage - 1, currentPage, currentPage + 1].filter(page => page >= 1 && page <= document.numPages);
  }, [currentPage, document]);

  const pageReady = useCallback((page: number) => {
    setReadyPages(pages => pages.has(page) ? pages : new Set(pages).add(page));
  }, []);

  const navigate = useCallback((direction: -1 | 1) => {
    if (!document || turn) return;
    const target = currentPage + direction;
    if (target < 1 || target > document.numPages || !readyPages.has(target)) return;
    setTurn({ direction: direction === 1 ? "forward" : "backward", target });
    clearTimeout(turnTimer.current);
    turnTimer.current = setTimeout(() => {
      setCurrentPage(target);
      setTurn(undefined);
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : PAGE_TURN_DURATION);
  }, [currentPage, document, readyPages, turn]);

  const changeZoom = (nextZoom: number) => {
    setReadyPages(new Set());
    setZoom(nextZoom);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        navigate(event.key === "ArrowLeft" ? -1 : 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigate]);

  const previousDisabled = currentPage <= 1 || !!turn || !readyPages.has(currentPage - 1);
  const nextDisabled = !document || currentPage >= document.numPages || !!turn || !readyPages.has(currentPage + 1);

  return <section className="practice-pdf-reader" aria-label={`${title} PDF viewer`}>
    <div className="practice-pdf-toolbar">
      <strong title={title}>{title}</strong>
      <div className="practice-pdf-controls" aria-label="PDF reading controls">
        <button type="button" onClick={() => navigate(-1)} disabled={previousDisabled} aria-label="Previous page">←</button>
        <span>Page <b>{currentPage}</b> / {document?.numPages ?? "—"}</span>
        <button type="button" onClick={() => navigate(1)} disabled={nextDisabled} aria-label="Next page">→</button>
        <i aria-hidden="true" />
        <button type="button" onClick={() => changeZoom(Math.max(MIN_ZOOM, zoom - ZOOM_STEP))} disabled={zoom <= MIN_ZOOM || !!turn} aria-label="Zoom out">−</button>
        <span>{Math.round(zoom * 100)}%</span>
        <button type="button" onClick={() => changeZoom(Math.min(MAX_ZOOM, zoom + ZOOM_STEP))} disabled={zoom >= MAX_ZOOM || !!turn} aria-label="Zoom in">+</button>
      </div>
    </div>
    <div className="practice-pdf-viewport" aria-live="polite">
      <div ref={pagesViewport} className="practice-pdf-pages" data-current-page={currentPage}>
        {!pdfUrl.trim() ? <p className="practice-pdf-status">No document is available for this book yet.</p> : null}
        {pdfUrl.trim() && !document && !error ? <p className="practice-pdf-status">Loading document…</p> : null}
        {error ? <p className="practice-pdf-status" role="alert">The document could not be loaded.</p> : null}
        {document ? <div className="practice-pdf-book">
          {pageWindow.map(pageNumber => {
            const isCurrent = pageNumber === currentPage;
            const isTarget = pageNumber === turn?.target;
            const layerClass = ["practice-pdf-layer", isCurrent ? "is-current" : "is-adjacent", isTarget ? "is-turn-target" : "", isCurrent && turn ? `is-turning-${turn.direction}` : ""].filter(Boolean).join(" ");
            return <div className={layerClass} key={pageNumber} aria-hidden={!isCurrent && !isTarget}>
              <PdfPage document={document} pageNumber={pageNumber} zoom={zoom} onReady={pageReady} />
            </div>;
          })}
        </div> : null}
      </div>
      <button className="practice-page-arrow practice-page-arrow--previous" type="button" onClick={() => navigate(-1)} disabled={previousDisabled}>← Previous Page</button>
      <button className="practice-page-arrow practice-page-arrow--next" type="button" onClick={() => navigate(1)} disabled={nextDisabled}>Next Page →</button>
    </div>
  </section>;
}
