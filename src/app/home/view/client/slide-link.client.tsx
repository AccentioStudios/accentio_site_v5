"use client";

import type { ReactNode } from "react";
import { useStoryboardNav } from "./storyboard-context";

/** A text control that flies to a slide, for links inside server sections. */
export function SlideLink({ target, className, tabIndex, children }: {
  target: number;
  className?: string;
  tabIndex?: number;
  children: ReactNode;
}) {
  const { go } = useStoryboardNav();
  return (
    <button type="button" className={className} tabIndex={tabIndex} onClick={() => go(target)}>
      {children}
    </button>
  );
}
