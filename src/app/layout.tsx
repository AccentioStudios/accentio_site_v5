import type { ReactNode } from "react";

/**
 * Pass-through root layout. The real <html>/<body> live in `[locale]/layout.tsx`
 * so `lang` can follow the active locale. It imports no styles: the home page and
 * the Labs pages use different versions of Excelsior, and each group loads its own.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
