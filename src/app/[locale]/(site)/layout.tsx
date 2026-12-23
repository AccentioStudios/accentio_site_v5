import type { ReactNode } from "react";
import "@/excelsior/styles/excelsior.css";
import "../../globals.css";

/**
 * Styles of the home page and the legal pages. The Labs pages load the Excelsior
 * package in `labs/layout.tsx`: both share token names with different values, so
 * no page may load the two.
 */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return children;
}
