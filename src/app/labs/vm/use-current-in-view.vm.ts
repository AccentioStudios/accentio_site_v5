"use client";

import { useEffect, useRef } from "react";

/** Brings the current link to the middle of a list that scrolls sideways. `box` goes on an element around the list. */
export function useCurrentInView(current: string | undefined) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const link = box.current?.querySelector<HTMLElement>("[aria-current]");
    const list = link?.closest("ul");
    if (!link || !list) return;
    // only the list moves: scrollIntoView() would move the page too
    list.scrollTo({ left: link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2 });
  }, [current]);

  return box;
}
