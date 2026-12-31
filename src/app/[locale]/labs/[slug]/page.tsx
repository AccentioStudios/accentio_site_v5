import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/bootstrap/config/site";
import { LANGS, LANG_TAGS, OG_LOCALES, isLang, type Lang } from "@/bootstrap/i18n/locale";
import { getHome } from "@/app/home/controllers/home.controller";
import { getLabProject, getLabsCopy } from "@/app/labs/controllers/labs.controller";
import { ManekiDemo } from "@/app/labs/view/client/maneki/maneki-demo.client";
import { ManekiHero } from "@/app/labs/view/client/maneki/maneki-hero.client";
import { LabPageView } from "@/app/labs/view/server/lab-page.view";
import { ManekiForms } from "@/app/labs/view/server/maneki-forms.view";
import { ManekiPanel } from "@/app/labs/view/server/maneki-panel.view";
import { ManekiPatterns } from "@/app/labs/view/server/maneki-patterns.view";
import { LAB_SLUGS, isLabSlug, type LabSlug } from "@/feature/core/labs/domain/entity/lab-project.entity";

type Params = Promise<{ locale: string; slug: string }>;

const pathOf = (slug: LabSlug, lang: Lang) => `/${lang}/labs/${slug}`;

export const dynamicParams = false;

export function generateStaticParams() {
  return LAB_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLang(locale) || !isLabSlug(slug)) notFound();
  const project = await getLabProject(slug, locale);
  const title = `${project.name} — Accentio Labs`;
  const description = `${project.what} ${project.description}`;
  const { pre, accent, post } = project.statement;
  const image = {
    url: `/labs/${slug}-og-${locale}.png`,
    width: 1200,
    height: 630,
    type: "image/png",
    alt: `${project.name}. ${pre}${accent}${post}`,
  };

  return {
    title,
    description,
    alternates: {
      canonical: pathOf(slug, locale),
      languages: Object.fromEntries(LANGS.map((l) => [LANG_TAGS[l], pathOf(slug, l)])),
    },
    openGraph: {
      type: "article",
      siteName: "Accentio Studios",
      title,
      description,
      url: `${SITE_URL}${pathOf(slug, locale)}`,
      locale: OG_LOCALES[locale],
      alternateLocale: LANGS.filter((l) => l !== locale).map((l) => OG_LOCALES[l]),
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** /[locale]/labs/[slug] — the page of an Accentio Labs product. */
export default async function LabPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  if (!isLang(locale) || !isLabSlug(slug)) notFound();
  const [project, copy, home] = await Promise.all([getLabProject(slug, locale), getLabsCopy(locale), getHome(locale)]);

  return (
    <LabPageView
      project={project}
      copy={copy}
      footer={{
        blog: { label: "Blog", href: home.blogUrl },
        contact: home.copy.contact.contactLabel,
        privacy: home.copy.contact.privacy,
        copyright: home.copyright,
      }}
      lang={locale}
      background="#D4442E"
      pattern={<ManekiPatterns />}
      art={<ManekiHero />}
      forms={<ManekiForms items={project.forms.items} url={`${SITE_URL}${pathOf(slug, locale)}`} />}
      demo={<ManekiDemo lang={locale} pageUrl={`${SITE_URL}${pathOf(slug, locale)}`} />}
      panel={<ManekiPanel lang={locale} />}
    />
  );
}
