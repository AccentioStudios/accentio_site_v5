"use client";

import { buttonVariants } from "@accentiostudios/excelsior/react/button";
import { cn } from "@accentiostudios/excelsior/react/cn";
import { SectionNav, type SectionNavItem } from "@accentiostudios/excelsior/react/section-nav";
import { useActiveSection } from "@accentiostudios/excelsior/react/use-active-section";
import { useCurrentInView } from "../../vm/use-current-in-view.vm";
import { useStickyBar } from "../../vm/use-sticky-bar.vm";

/**
 * The index of a project page. It stays on top while the page scrolls, and there it also shows the
 * logo that left with the header, a line with how much of the page is read and, with `action`, the
 * main link of the page on the right.
 */
export function LabSectionNav({ items, label, logo, action }: { items: SectionNavItem[]; label: string; logo: { href: string; label: string }; action?: { href: string; label: string } }) {
  const { active, select } = useActiveSection(items.map((item) => item.id));
  const { edge, stuck } = useStickyBar();
  const bar = useCurrentInView(active);
  return (
    <>
      <span ref={edge} aria-hidden="true" className="block" />
      <div ref={bar} className="lab-index sticky top-0 z-sticky" data-stuck={stuck || undefined}>
        <a href={logo.href} aria-label={logo.label} className="lab-index-logo rounded-sm outline-hidden focus-visible:ring-3 focus-visible:ring-ring">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/labs/accentio-labs.svg" alt="" width={663} height={76} />
        </a>
        <SectionNav
          items={items}
          current={active}
          onSelect={select}
          label={label}
          visible="always"
          className="static mx-0 mb-0 border-0 bg-transparent px-[calc(var(--site-gutter)-12px)] backdrop-blur-none rail:mx-0 rail:px-[calc(var(--site-gutter)-12px)]"
        />
        {action && (
          <a href={action.href} className={cn(buttonVariants({ size: "sm", shape: "pill" }), "lab-touch lab-index-action")}>
            {action.label}
          </a>
        )}
        <span aria-hidden="true" className="lab-index-progress" />
      </div>
    </>
  );
}
