"use client";

import { createContext, useContext } from "react";

/** Navigation handlers exposed by the shell to leaf interactive islands. */
export interface StoryboardNav {
  /** Smooth-scroll the storyboard to slide index `i`. */
  go: (i: number) => void;
  /** Jump back to the first slide. */
  goTop: () => void;
}

const StoryboardContext = createContext<StoryboardNav | null>(null);

export const StoryboardProvider = StoryboardContext.Provider;

/** Access the storyboard navigation from inside a client island. */
export function useStoryboardNav(): StoryboardNav {
  const value = useContext(StoryboardContext);
  if (!value) {
    throw new Error("useStoryboardNav must be used within <StoryboardShell>");
  }
  return value;
}
