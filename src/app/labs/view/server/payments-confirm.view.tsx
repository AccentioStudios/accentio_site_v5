import type { Lang } from "@/bootstrap/i18n/locale";
import type { LabsCopy } from "@/feature/core/labs/domain/entity/lab-project.entity";
import type { PaymentsPage } from "@/feature/core/labs/domain/entity/payments-page.entity";
import { PaymentsConfirm } from "../client/payments-confirm.client";
import { LabFooter, LabHeader, type LabFooterCopy } from "./lab-parts.view";
import { WHITE_PILL } from "./payments-page.view";
import { Sky } from "./sky.view";

/** The page the link of the confirmation email opens: one card, on the sky of Accentio. */
export function PaymentsConfirmView({ page, copy, footer, lang }: { page: PaymentsPage; copy: LabsCopy; footer: LabFooterCopy; lang: Lang }) {
  return (
    <div className="payments-page relative isolate flex min-h-dvh flex-col overflow-clip">
      <LabHeader lang={lang} backToLabs={copy.backToLabs} />
      <main className="pay-wrap grid flex-1 pt-6 pb-16 rail:pb-24">
        <section data-tone="blue" className="pay-card pay-confirm">
          <Sky shape="swell" />
          <PaymentsConfirm copy={page.waitlist.confirm} lang={lang} pill={WHITE_PILL} />
        </section>
      </main>
      <LabFooter footer={footer} lang={lang} contact={`/${lang}?product=${encodeURIComponent(page.name)}#contact`} />
    </div>
  );
}
