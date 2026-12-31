import type { ReactNode } from "react";
import { cn } from "@accentiostudios/excelsior/react/cn";
import { LanguageSwitcher } from "@/app/_components/language-switcher.client";
import type { Lang } from "@/bootstrap/i18n/locale";
import type { Headline } from "@/feature/core/home/domain/entity/home.entity";

/** The words of the footer, shared with the home page. */
export interface LabFooterCopy {
  blog: { label: string; href: string };
  contact: string;
  privacy: string;
  copyright: string;
}

/**
 * The parts every page of Accentio Labs shares: the header, the footer, the lights and the headlines
 * with their accent. Links to the home page are plain `<a>`: the two pages use different
 * stylesheets, so they need a full page load.
 */
export function LabHeader({ lang, backToLabs, children }: { lang: Lang; backToLabs: string; children?: ReactNode }) {
  return (
    <header className="px-(--site-gutter) flex h-16 items-center justify-between gap-6 rail:h-20">
      <a href={`/${lang}#labs`} aria-label={backToLabs} className="lab-touch rounded-sm outline-hidden focus-visible:ring-3 focus-visible:ring-ring">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/labs/accentio-labs.svg" alt="" width={663} height={76} className="h-4 w-auto rail:h-5" />
      </a>
      <div className="flex items-center gap-4 rail:gap-6">
        {children}
        <LanguageSwitcher current={lang} />
      </div>
    </header>
  );
}

export function LabFooter({ footer, lang, contact }: { footer: LabFooterCopy; lang: Lang; contact: string }) {
  const home = `/${lang}`;
  return (
    <footer className="relative px-(--site-gutter) flex flex-wrap items-center justify-between gap-x-10 gap-y-5 border-t border-border py-8 text-site-label text-muted-foreground">
      <Light color="blue" className="-bottom-[54vw] left-[14vw]" />
      <a href={home} className="lab-touch rounded-sm outline-hidden focus-visible:ring-3 focus-visible:ring-ring">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/accentio_studios_blue.svg" alt="Accentio Studios" className="h-[22px] w-auto" />
      </a>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <FooterLink href={footer.blog.href}>{footer.blog.label}</FooterLink>
        <FooterLink href={contact}>{footer.contact}</FooterLink>
        <FooterLink href={`${home}/company/privacy`}>{footer.privacy}</FooterLink>
        <span>{footer.copyright}</span>
      </div>
    </footer>
  );
}

/** A soft light behind the page. Its section places it. */
export function Light({ color, className }: { color: "wine" | "purple" | "blue"; className: string }) {
  return <span aria-hidden="true" data-color={color} className={cn("lab-light", className)} />;
}

/**
 * A headline with its one italic word, "el acento" (see docs/brand/narrative.md). The sign that
 * follows the word stays on its line: the word is a box of its own, and the line could break after it.
 */
export function Accent({ headline, className }: { headline: Headline; className?: string }) {
  const sign = headline.post.match(/^[.,:;!?]+/)?.[0] ?? "";
  return (
    <>
      {headline.pre}
      <span className="whitespace-nowrap">
        <em className={cn("font-normal italic", className)}>{headline.accent}</em>
        {sign}
      </span>
      {headline.post.slice(sign.length)}
    </>
  );
}

export function SectionTitle({ headline }: { headline: Headline }) {
  return (
    <h2 className="lab-fade max-w-[18ch] font-headline text-site-headline font-bold text-balance">
      <Accent headline={headline} className="lab-accent inline-block origin-bottom text-primary" />
    </h2>
  );
}

/** What a section shows, and what to do with it. */
export function SectionWords({ headline, lead }: { headline: Headline; lead: string }) {
  return (
    <div>
      <SectionTitle headline={headline} />
      <p className="lab-fade mt-6 max-w-[62ch] text-site-lead text-pretty text-muted-foreground">{lead}</p>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="inline-flex min-h-11 items-center rounded-sm transition-colors outline-hidden hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring rail:pointer-fine:min-h-6">
      {children}
    </a>
  );
}
