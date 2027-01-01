import type { CSSProperties } from "react";
import type { Lang } from "@/bootstrap/i18n/locale";
import type { PaymentsScenes } from "@/feature/core/labs/domain/entity/payments-page.entity";
import { TotalDetail } from "./payments-details.view";
import { delay, SENT } from "./payments-parts.view";
import { ChargeScene } from "./payments-scenes.view";

/** When the invoice leaves, and when the page is in its place, in seconds. */
const MOVE = SENT + 0.7;
const SETTLED = MOVE + 0.9;

/**
 * From what the company wants to receive to the payment of its customer, in one take and in one place:
 * the total adds up, the link goes out, the invoice leaves with it, and the page where the customer
 * pays takes its place (`pay-bill` of payments.css).
 */
export function BillingScene({ copy, lang }: { copy: PaymentsScenes; lang: Lang }) {
  const scene = { copy, lang };
  return (
    <div className="pay-bill" style={delay(MOVE)}>
      <TotalDetail {...scene} className="pay-bill-total" />
      {/* the page comes in with its own delay, and what happens on it waits until it is in its place */}
      <div className="grid" style={{ "--delay": `${SETTLED}s`, ...delay(MOVE - SETTLED) } as CSSProperties}>
        <ChargeScene {...scene} className="pay-bill-page" />
      </div>
    </div>
  );
}
