import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Material } from "@/excelsior";
import { LANGS, LANG_TAGS, OG_LOCALES, isLang } from "@/bootstrap/i18n/locale";
import { LanguageSwitcher } from "@/app/_components/language-switcher.client";
import { PRIVACY, COMPANY } from "./content";

const SITE_URL = "https://accentiostudios.com";
const CNPJ = "45.024.263/0001-79";
const PRIVACY_EMAIL = "hello@accentiostudios.com";
/** Registered address in the CNPJ record (Decreto 7.962/2013, art. 2, II). */
const ADDRESS = "Rua Doutor Mário Sampaio Martins, 30, Jardim São Dimas, São José dos Campos/SP, CEP 12245‑100, Brasil";

const DESCRIPTIONS = {
  es: "Cómo Accentio Studios recopila, utiliza, comparte y protege tu información personal.",
  en: "How Accentio Studios collects, uses, shares and protects your personal information.",
  pt: "Como a Accentio Studios coleta, utiliza, compartilha e protege as suas informações pessoais.",
} as const;

export function generateStaticParams() {
  return LANGS.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLang(locale)) notFound();
  const title = `${PRIVACY[locale].title} — Accentio Studios`;
  const description = DESCRIPTIONS[locale];

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: {
      canonical: `/${locale}/company/privacy`,
      languages: Object.fromEntries(LANGS.map((l) => [LANG_TAGS[l], `/${l}/company/privacy`])),
    },
    openGraph: {
      type: "article",
      siteName: "Accentio Studios",
      title,
      description,
      url: `${SITE_URL}/${locale}/company/privacy`,
      locale: OG_LOCALES[locale],
    },
  };
}

/**
 * /[locale]/company/privacy — static legal page (same URL shape as the current
 * production site). Server-rendered, no 3D / scroller: a calm, readable
 * document built ON the Excelsior design system (semantic dark tokens + a
 * Crystal material surface). Content is Accentio's own privacy policy
 * (v1.0.0, 21 May 2023) in the three languages the studio speaks.
 */
export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLang(locale)) notFound();
  const t = PRIVACY[locale];

  return (
    <main style={pageStyle}>
      <div style={containerStyle}>
        {/* top bar */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--space-4)", marginBottom: "var(--space-10)", flexWrap: "wrap" }}>
          <Link href={`/${locale}`} aria-label="Accentio Studios">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/accentio_studios_blue.svg" alt="Accentio Studios" style={{ height: 24, width: "auto", display: "block" }} />
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-4)" }}>
            <LanguageSwitcher current={locale} />
            <Link href={`/${locale}`} style={backLinkStyle}>{t.back}</Link>
          </div>
        </div>

        <Material kind="crystal" dp={2} style={surfaceStyle}>
          <header style={{ marginBottom: "var(--space-10)", paddingBottom: "var(--space-6)", borderBottom: "1px solid var(--border)" }}>
            <div style={eyebrowStyle}>{t.eyebrow}</div>
            <h1 style={h1Style}>{t.title}</h1>
            <dl style={metaStyle}>
              <div style={metaRow}><dt style={metaKey}>{t.metaLabels.company}</dt><dd style={metaVal}>{COMPANY}</dd></div>
              <div style={metaRow}><dt style={metaKey}>{t.metaLabels.cnpj}</dt><dd style={metaVal}>{CNPJ}</dd></div>
              <div style={metaRow}><dt style={metaKey}>{t.metaLabels.address}</dt><dd style={metaVal}>{ADDRESS}</dd></div>
              <div style={metaRow}><dt style={metaKey}>{t.metaLabels.contact}</dt><dd style={metaVal}><a href={`mailto:${PRIVACY_EMAIL}`} style={{ color: "inherit" }}>{PRIVACY_EMAIL}</a></dd></div>
              <div style={metaRow}><dt style={metaKey}>{t.metaLabels.updated}</dt><dd style={metaVal}>{t.updatedValue}</dd></div>
            </dl>
          </header>

          {t.blocks.map((b, i) => {
            if (b.h2) return <h2 key={i} style={h2Style}>{b.h2}</h2>;
            if (b.h3) return <h3 key={i} style={h3Style}>{b.h3}</h3>;
            if (b.list)
              return (
                <ul key={i} style={ulStyle}>
                  {b.list.map((li) => (
                    <li key={li} style={liStyle}>{li}</li>
                  ))}
                </ul>
              );
            if (b.email)
              return (
                <p key={i} style={pStyle}>
                  {b.email.before}
                  <a href={`mailto:${PRIVACY_EMAIL}`} style={linkStyle}>{PRIVACY_EMAIL}</a>
                  {b.email.after}
                </p>
              );
            return <p key={i} style={pStyle}>{b.p}</p>;
          })}
        </Material>

        <footer style={{ marginTop: "var(--space-8)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "var(--space-3)" }}>
          <Link href={`/${locale}`} style={backLinkStyle}>{t.back}</Link>
          <span style={{ fontFamily: "'Inter',sans-serif", color: "var(--muted-foreground)", fontSize: 12.5 }}>
            © {new Date().getFullYear()} Accentio Studios · BR CNPJ {CNPJ}
          </span>
        </footer>
      </div>
    </main>
  );
}

/* --------- styles (Excelsior semantic tokens; .dark active via <html>) ---------- */

const pageStyle: CSSProperties = {
  // globals.css locks `body { overflow: hidden }` for the home snap-scroller, so
  // this route needs its OWN scroll container (a plain document can't scroll).
  height: "100dvh",
  overflowY: "auto",
  WebkitOverflowScrolling: "touch",
  background: "var(--background)",
  color: "var(--foreground)",
  padding: "clamp(28px,6vw,80px) clamp(20px,6vw,48px)",
};

const containerStyle: CSSProperties = { maxWidth: 820, margin: "0 auto" };

const surfaceStyle: CSSProperties = {
  padding: "clamp(24px,4vw,52px)",
  borderRadius: "var(--radius-xl)",
};

const eyebrowStyle: CSSProperties = {
  fontFamily: "'Inter',sans-serif",
  color: "var(--primary)",
  fontSize: 13,
  letterSpacing: "0.25em",
  textTransform: "uppercase",
  marginBottom: "var(--space-3)",
};

const h1Style: CSSProperties = {
  fontFamily: "'Montserrat',sans-serif",
  fontWeight: 700,
  color: "var(--foreground)",
  fontSize: "clamp(30px,5vw,52px)",
  lineHeight: 1.06,
  margin: "0 0 var(--space-5)",
};

const h2Style: CSSProperties = {
  fontFamily: "'Montserrat',sans-serif",
  fontWeight: 700,
  color: "var(--foreground)",
  fontSize: "clamp(20px,2.6vw,28px)",
  lineHeight: 1.2,
  margin: "var(--space-10) 0 var(--space-4)",
};

const h3Style: CSSProperties = {
  fontFamily: "'Montserrat',sans-serif",
  fontWeight: 600,
  color: "var(--primary)",
  fontSize: "clamp(16px,1.9vw,19px)",
  margin: "var(--space-6) 0 var(--space-3)",
};

const pStyle: CSSProperties = {
  fontFamily: "'Inter',sans-serif",
  color: "var(--muted-foreground)",
  fontSize: 16,
  lineHeight: 1.7,
  margin: "0 0 var(--space-4)",
};

const ulStyle: CSSProperties = {
  margin: "0 0 var(--space-4)",
  paddingLeft: 22,
  display: "flex",
  flexDirection: "column",
  gap: "var(--space-2)",
};

const liStyle: CSSProperties = {
  fontFamily: "'Inter',sans-serif",
  color: "var(--muted-foreground)",
  fontSize: 16,
  lineHeight: 1.6,
};

const linkStyle: CSSProperties = {
  color: "var(--primary)",
  textDecoration: "none",
  borderBottom: "1px solid color-mix(in srgb, var(--primary) 50%, transparent)",
};

const backLinkStyle: CSSProperties = {
  fontFamily: "'Inter',sans-serif",
  color: "var(--muted-foreground)",
  fontSize: 14,
  textDecoration: "none",
};

const metaStyle: CSSProperties = { margin: 0, display: "flex", flexDirection: "column", gap: "var(--space-2)" };
const metaRow: CSSProperties = { display: "flex", gap: "var(--space-3)", flexWrap: "wrap" };
const metaKey: CSSProperties = {
  fontFamily: "'Inter',sans-serif",
  color: "var(--muted-foreground)",
  fontSize: 13,
  minWidth: 92,
  opacity: 0.72,
};
const metaVal: CSSProperties = {
  fontFamily: "'Inter',sans-serif",
  color: "var(--foreground)",
  fontSize: 13,
  margin: 0,
  opacity: 0.85,
  flex: "1 1 0",
  minWidth: 0,
};
