"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, List, Maximize2, Minimize2, MoveHorizontal, ZoomIn, ZoomOut } from "lucide-react";
import type { InterviewQuestion } from "../types/interviewQuestion";
import { buildUnits, keepsWithNext, paginate, PIECES, type Unit } from "./content";
import QuestionIndex from "./QuestionIndex";
import UnitView from "./UnitView";
import styles from "./viewer.module.css";

/** A4 proportions; phones get a narrower page so that the text stays readable when fitted. */
const PAGES = {
  wide: { width: 794, height: 1123, padding: 56, font: 15 },
  narrow: { width: 344, height: 560, padding: 18, font: 14 },
};
const HEADER = 44;
const FOOTER = 30;
const GAP = 16;
const NOTE = "• Images marked with ★ are AI-generated.";

export default function DocumentViewer({ title, questions }: { title: string; questions: InterviewQuestion[] }) {
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const measure = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState(0);
  const [assetsReady, setAssetsReady] = useState(false);
  const [layout, setLayout] = useState<{ size: keyof typeof PAGES; pages: number[][]; heights: number[] } | null>(null);
  const [indexOpen, setIndexOpen] = useState(false);
  const [active, setActive] = useState(1);
  const [query, setQuery] = useState("");
  // Where the last index jump landed: the counter then names that page, even low down on it.
  const jumped = useRef<{ top: number; page: number; question: number } | null>(null);
  const [zoom, setZoom] = useState<number | "fit">("fit");
  const [current, setCurrent] = useState(1);
  const [full, setFull] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const size: keyof typeof PAGES = available && available < 640 ? "narrow" : "wide";
  const units = useMemo(() => buildUnits(questions, NOTE, PIECES[size]), [questions, size]);

  useLayoutEffect(() => {
    const element = scroller.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setAvailable(element.clientWidth));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Page breaks depend on real heights, so the fonts have to be there before measuring. Image
  // heights come from the recorded sizes, so the images themselves load only when scrolled to.
  useEffect(() => {
    let live = true;
    const text = JSON.stringify(units);
    // Web fonts load on first use, which would be after measuring, so ask for them now.
    const fonts = ["400", "600", "700", "800", "italic 400"].map((face) =>
      document.fonts.load(`${face} 15px Inter`, text).catch(() => []));
    Promise.all(fonts).then(() => live && setAssetsReady(true));
    return () => { live = false; };
  }, [units, attempt]);

  const page = PAGES[size];
  const contentHeight = page.height - 2 * page.padding - HEADER - FOOTER;

  useLayoutEffect(() => {
    if (!assetsReady || !available || !measure.current) return;
    try {
      const heights = Array.from(measure.current.children, (child) => child.getBoundingClientRect().height);
      if (!units.length || heights.length !== units.length) throw new Error("nothing to lay out");
      setLayout({ size, heights, pages: paginate(heights, units.map(keepsWithNext), contentHeight) });
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [assetsReady, available, size, contentHeight, units, attempt]);

  const fit = available ? Math.max(0.25, Math.min(2, (available - 24) / page.width)) : 1;
  // "Fit" never enlarges beyond actual size by itself; the fit-to-width button does.
  const [wideFit, setWideFit] = useState(false);
  const scale = zoom === "fit" ? (wideFit ? fit : Math.min(1, fit)) : zoom;
  const step = page.height * scale + GAP;
  const total = layout?.pages.length ?? 0;

  const goTo = useCallback((number: number, smooth = true) => {
    const target = Math.max(1, Math.min(total, number));
    scroller.current?.scrollTo({ top: (target - 1) * step, behavior: smooth ? "smooth" : "auto" });
  }, [total, step]);

  const onScroll = () => {
    const element = scroller.current;
    if (element && total) {
      const jump = jumped.current;
      if (jump && Math.abs(element.scrollTop - jump.top) < 2) return setCurrent(jump.page);
      jumped.current = null;
      const atEnd = element.scrollTop + element.clientHeight >= element.scrollHeight - 2;
      setCurrent(atEnd ? total : Math.min(total, Math.floor((element.scrollTop + Math.min(element.clientHeight / 3, step / 2)) / step) + 1));
    }
  };

  // Page number and position on it for every question.
  const places = useMemo(() => {
    const found: { page: number; offset: number }[] = [];
    layout?.pages.forEach((indexes, number) => {
      let offset = page.padding + HEADER;
      for (const index of indexes) {
        if (units[index]?.kind === "question") found.push({ page: number + 1, offset });
        offset += layout.heights[index];
      }
    });
    return found;
  }, [layout, units, page.padding]);

  const openQuestion = (number: number) => {
    const element = scroller.current;
    const place = places[number - 1];
    if (!element || !place) return;
    // Past the scroller padding and most of the title margin, so the title sits near the top.
    const top = Math.min((place.page - 1) * step + 12 + (place.offset + 14) * scale, element.scrollHeight - element.clientHeight);
    jumped.current = { top, page: place.page, question: number };
    element.scrollTo({ top, behavior: "auto" });
    setCurrent(place.page);
    setActive(number);
    setIndexOpen(false);
  };

  const toggleIndex = () => {
    // Highlight the question being read: the last one that starts on or before this page.
    if (!indexOpen) {
      const reading = places.reduce((found, place, i) => (place.page <= current ? i + 1 : found), 1);
      setActive(jumped.current?.question ?? reading);
    }
    setIndexOpen(!indexOpen);
  };

  // Zooming keeps the reader on the same page.
  const currentRef = useRef(1);
  currentRef.current = current;
  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollTop = (currentRef.current - 1) * step;
  }, [step]);

  const zoomBy = (factor: number) => setZoom(Math.round(Math.max(0.25, Math.min(3, scale * factor)) * 100) / 100);
  const fitWidth = () => { setWideFit(true); setZoom("fit"); };

  useEffect(() => {
    const changed = () => setFull(document.fullscreenElement === root.current);
    document.addEventListener("fullscreenchange", changed);
    return () => document.removeEventListener("fullscreenchange", changed);
  }, []);

  // Browsers without element fullscreen (iPhone) get the viewer pinned over the page instead.
  const toggleFullscreen = async () => {
    if (document.fullscreenElement) return void document.exitFullscreen();
    if (!full && root.current?.requestFullscreen) {
      try {
        return await root.current.requestFullscreen();
      } catch {
        /* fall through to the pinned view */
      }
    }
    setFull((value) => !value);
  };

  const pageStyle = {
    width: page.width, height: page.height, padding: page.padding, fontSize: page.font,
    // An image and its caption must fit on one page.
    "--image-max": `${Math.min(420, contentHeight - 80)}px`,
  } as React.CSSProperties;
  const render = (unit: Unit, index: number) => (
    <div key={index} className={styles.unit}><UnitView unit={unit} /></div>
  );

  return (
    <div ref={root} className={`${styles.root} ${full ? styles.full : ""}`} data-testid="document-viewer">
      <div className={styles.toolbar}>
        <Link href="../interview-questions" className={styles.back} aria-label="Back to Interview Questions">
          <ChevronLeft size={16} /> <span>Back</span>
        </Link>
        <h1 className={styles.title}>{title}</h1>
        <div className={styles.group}>
          <button type="button" onClick={toggleIndex} disabled={!total} aria-expanded={indexOpen} aria-label="Question index">
            <List size={16} /> <span>Index</span>
          </button>
        </div>
        <div className={styles.group}>
          <button type="button" onClick={() => goTo(current - 1)} disabled={current <= 1} aria-label="Previous page"><ChevronLeft size={16} /></button>
          <span className={styles.counter} aria-live="polite">{total ? `${current} / ${total}` : "– / –"}</span>
          <button type="button" onClick={() => goTo(current + 1)} disabled={current >= total} aria-label="Next page"><ChevronRight size={16} /></button>
        </div>
        <div className={styles.group}>
          <button type="button" onClick={() => zoomBy(1 / 1.2)} disabled={scale <= 0.25} aria-label="Zoom out"><ZoomOut size={16} /></button>
          <span className={styles.counter}>{Math.round(scale * 100)}%</span>
          <button type="button" onClick={() => zoomBy(1.2)} disabled={scale >= 3} aria-label="Zoom in"><ZoomIn size={16} /></button>
          <button type="button" onClick={fitWidth} aria-label="Fit to width" title="Fit to width"><MoveHorizontal size={16} /></button>
          <button type="button" onClick={toggleFullscreen} aria-label={full ? "Exit fullscreen" : "Fullscreen"} title="Fullscreen">
            {full ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>
      </div>

      <div className={styles.body}>
      {indexOpen && (
        <QuestionIndex questions={questions} query={query} onQuery={setQuery} active={active}
          onSelect={openQuestion} onClose={() => setIndexOpen(false)} />
      )}
      <div ref={scroller} className={styles.scroller} onScroll={onScroll} tabIndex={0} aria-label={`${title} document`}>
        {failed ? (
          <div className={styles.status} role="alert">
            <p>This document could not be displayed.</p>
            <button type="button" onClick={() => { setFailed(false); setAttempt((n) => n + 1); }}>Try again</button>
          </div>
        ) : !layout || layout.size !== size ? (
          <div className={styles.status} role="status">Preparing document…</div>
        ) : (
          <div className={styles.pages}>
            {layout.pages.map((indexes, number) => (
              <div key={number} className={styles.sheet} style={{ width: page.width * scale, height: page.height * scale }}>
                <article className={styles.page} style={{ ...pageStyle, transform: `scale(${scale})` }} aria-label={`Page ${number + 1}`}>
                  <header className={styles.pageHeader}>
                    <span className={styles.brand}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/logo-isolated.png" alt="" draggable={false} /> Emple
                    </span>
                    <span>{title}</span>
                  </header>
                  <div className={styles.content} style={{ height: contentHeight }}>
                    {indexes.map((index) => render(units[index], index))}
                  </div>
                  <footer className={styles.pageFooter}>{number + 1} / {total}</footer>
                </article>
              </div>
            ))}
          </div>
        )}
        <p className={styles.printNote}>This document is available for viewing on Emple only.</p>
        {/* Off-screen copy at actual size, used only to measure each piece. */}
        {(!layout || layout.size !== size) && assetsReady && !failed && (
          <div ref={measure} className={`${styles.page} ${styles.measure}`} style={{ ...pageStyle, height: "auto" }} aria-hidden="true">
            {units.map(render)}
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
