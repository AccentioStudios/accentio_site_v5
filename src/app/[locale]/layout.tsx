import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { SITE_URL } from "@/bootstrap/config/site";
import { LANGS, LANG_TAGS, OG_LOCALES, isLang, type Lang } from "@/bootstrap/i18n/locale";

/** Per-language title/description + the social card shipped for each. */
const META: Record<Lang, { title: string; description: string; ogImage: string; alt: string }> = {
  es: {
    title: "Accentio Studios, laboratorio de UX",
    description:
      "Somos un laboratorio de UX: diseñamos apps para personas comunes. Sube a bordo. El despegue empieza con un scroll.",
    ogImage: "/OG_ES.png",
    alt: "Accentio Studios, laboratorio de UX",
  },
  en: {
    title: "Accentio Studios, UX lab",
    description:
      "We are a UX lab: we design apps for everyday people. Come aboard. Liftoff starts with a scroll.",
    ogImage: "/OG_EN.png",
    alt: "Accentio Studios, UX lab",
  },
  pt: {
    title: "Accentio Studios, laboratório de UX",
    description:
      "Somos um laboratório de UX: desenhamos apps para pessoas comuns. Embarque. A decolagem começa com um scroll.",
    ogImage: "/OG_PT.png",
    alt: "Accentio Studios, laboratório de UX",
  },
};

/** Prerender the three locales at build time. The home page refreshes later, when the blog does. */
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
  const m = META[locale];

  return {
    metadataBase: new URL(SITE_URL),
    title: m.title,
    description: m.description,
    icons: { icon: "/favicon.png", shortcut: "/favicon.png", apple: "/favicon.png" },
    alternates: {
      canonical: `/${locale}`,
      // hreflang — tells Google these are translations of one another
      languages: Object.fromEntries(LANGS.map((l) => [LANG_TAGS[l], `/${l}`])),
    },
    openGraph: {
      type: "website",
      siteName: "Accentio Studios",
      title: m.title,
      description: m.description,
      url: `${SITE_URL}/${locale}`,
      locale: OG_LOCALES[locale],
      alternateLocale: LANGS.filter((l) => l !== locale).map((l) => OG_LOCALES[l]),
      images: [{ url: m.ogImage, width: 1200, height: 630, type: "image/png", alt: m.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title: m.title,
      description: m.description,
      images: [m.ogImage],
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0E0B1E",
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLang(locale)) notFound();

  // Dark (space-blue) is the primary Excelsior theme.
  return (
    <html lang={LANG_TAGS[locale]} className="dark">
      <body>{children}</body>
    </html>
  );
}
