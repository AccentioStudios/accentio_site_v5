"use client";

import { useRef } from "react";

/**
 * For a link inside a dialog that leads to a section of the page under it. The section gets the focus
 * when the dialog closes, and the page scrolls to it once the dialog is gone, because until then the
 * page does not scroll. `go` marks that the link was used; any other close leaves the page where it was.
 */
export function useGoAfterClose(sectionId: string) {
  const going = useRef(false);
  const section = () => document.getElementById(sectionId);
  return {
    go: () => {
      going.current = true;
    },
    /** For `finalFocus`: the section, or `true` for the button that opened the dialog. */
    finalFocus: () => (going.current && section()) || true,
    /** For `onOpenChangeComplete`. The mark goes away at the next opening, because `finalFocus` runs after this. */
    onSettled: (open: boolean) => {
      if (open) going.current = false;
      else if (going.current) section()?.scrollIntoView();
    },
  };
}
