import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/bootstrap/config/site";
import { LANGS, LANG_TAGS, OG_LOCALES, isLang, type Lang } from "@/bootstrap/i18n/locale";
import { getHome } from "@/app/home/controllers/home.controller";
import { getLabsCopy, getPaymentsPage } from "@/app/labs/controllers/labs.controller";
import { PaymentsPageView } from "@/app/labs/view/server/payments-page.view";

type Params = Promise<{ locale: string }>;

const pathOf = (lang: Lang) => `/${lang}/labs/payments`;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLang(locale)) notFound();
  const page = await getPaymentsPage(locale);
  const title = `${page.name} — Accentio Labs`;
  const description = `${page.what} ${page.description}`;
  const { pre, accent, post } = page.statement;
  const image = {
    url: `/labs/payments-og-${locale}.jpg`,
    width: 1200,
    height: 630,
    type: "image/jpeg",
    alt: `${page.name}. ${pre}${accent}${post}`,
  };

  return {
    title,
    description,
    alternates: {
      canonical: pathOf(locale),
      languages: Object.fromEntries(LANGS.map((l) => [LANG_TAGS[l], pathOf(l)])),
    },
    openGraph: {
      type: "article",
      siteName: "Accentio Studios",
      title,
      description,
      url: `${SITE_URL}${pathOf(locale)}`,
      locale: OG_LOCALES[locale],
      alternateLocale: LANGS.filter((l) => l !== locale).map((l) => OG_LOCALES[l]),
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** /[locale]/labs/payments — the page of Accentio Payments (ACC-247). */
export default async function PaymentsLabPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!isLang(locale)) notFound();
  const [page, copy, home] = await Promise.all([getPaymentsPage(locale), getLabsCopy(locale), getHome(locale)]);

  return (
    <PaymentsPageView
      page={page}
      copy={copy}
      footer={{
        blog: { label: "Blog", href: home.blogUrl },
        contact: home.copy.contact.contactLabel,
        privacy: home.copy.contact.privacy,
        copyright: home.copyright,
      }}
      lang={locale}
    />
  );
}
