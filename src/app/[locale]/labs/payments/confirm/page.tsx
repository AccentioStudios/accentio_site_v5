import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang } from "@/bootstrap/i18n/locale";
import { getHome } from "@/app/home/controllers/home.controller";
import { getLabsCopy, getPaymentsPage } from "@/app/labs/controllers/labs.controller";
import { PaymentsConfirmView } from "@/app/labs/view/server/payments-confirm.view";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLang(locale)) notFound();
  const page = await getPaymentsPage(locale);
  return { title: `${page.waitlist.nav} — ${page.name}`, robots: { index: false }, alternates: { canonical: null, languages: {} } };
}

/** /[locale]/labs/payments/confirm: the link of the confirmation email of the waitlist (ACC-247). */
export default async function PaymentsConfirmPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!isLang(locale)) notFound();
  const [page, copy, home] = await Promise.all([getPaymentsPage(locale), getLabsCopy(locale), getHome(locale)]);

  return (
    <PaymentsConfirmView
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
