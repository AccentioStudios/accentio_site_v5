import type { ReactNode } from "react";
import "@/excelsior/styles/excelsior.css";
import "./globals.css";

/**
 * Pass-through root layout. The real <html>/<body> live in `[locale]/layout.tsx`
 * so `lang` can follow the active locale; this file only exists to hold the
 * global stylesheet imports that every route needs.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
