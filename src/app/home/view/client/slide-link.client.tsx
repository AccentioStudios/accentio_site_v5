"use client";

import type { ReactNode } from "react";
import { useStoryboardNav } from "./storyboard-context";

/**
 * A text control that flies to a slide, for links inside server sections.
 * `beforeGo` can hold the flight and start it later by calling `go`.
 */
export function SlideLink({ target, className, tabIndex, beforeGo, children }: {
  target: number;
  className?: string;
  tabIndex?: number;
  beforeGo?: (go: () => void) => void;
  children: ReactNode;
}) {
  const { go } = useStoryboardNav();
  const fly = () => go(target);
  return (
    <button type="button" className={className} tabIndex={tabIndex} onClick={() => (beforeGo ? beforeGo(fly) : fly())}>
      {children}
    </button>
  );
}
