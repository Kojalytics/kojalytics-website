"use client";

import { useEffect, useRef, useState } from "react";

/** How many chapters each pile shows at most (the ones nearest to the reader); the top pile also ends with the current one. */
const SHOWN = 3;

/**
 * The chapter piles on the right edge: while the page scrolls, the chapters already read stand as a small pile under
 * the header, ending with the chapter being read (dark, with an accent dash: "you are here"); the ones still to come
 * stand as a pile at the bottom. Each chapter moves from the bottom pile to the top one as it is reached. The piles
 * appear while scrolling and fade out about a second after it stops, and they stay away on the dark first screen.
 *
 * Decoration, not navigation (aria-hidden, no tab stops): the header menu links the same anchors. On touch screens the
 * piles let every tap through; with a mouse a chapter can be clicked. Only `opacity` and the list contents change.
 */
export default function SectionStack({ items }: { items: { id: string; label: string }[] }) {
  const [current, setCurrent] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const els = items.map((s) => document.getElementById(s.id));
    let frame = 0;
    let idle = 0;
    let last = 0;
    const measure = () => {
      frame = 0;
      // The chapter whose top has passed the upper part of the screen last.
      const line = window.innerHeight * 0.42;
      let now = 0;
      els.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= line) now = i;
      });
      if (now !== last) {
        last = now;
        setCurrent(now);
      }
      return now;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
      const el = root.current;
      if (!el) return;
      el.dataset.on = "1";
      window.clearTimeout(idle);
      idle = window.setTimeout(() => delete el.dataset.on, 1300);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      window.clearTimeout(idle);
    };
  }, [items]);

  const passed = items.slice(Math.max(0, current - (SHOWN - 1)), current + 1);
  const coming = items.slice(current + 1, current + 1 + SHOWN);
  const here = items[current]?.id;
  const pile = (list: typeof items) =>
    list.map((s) => (
      <li key={s.id} className={s.id === here ? "is-here" : undefined}>
        <a href={`#${s.id}`} tabIndex={-1}>
          {s.label}
        </a>
      </li>
    ));

  return (
    <div ref={root} aria-hidden className="kj-stack" data-first={current === 0 ? "1" : undefined}>
      <ol className="kj-stack-top">{pile(passed)}</ol>
      <ol className="kj-stack-bottom">{pile(coming)}</ol>
    </div>
  );
}
