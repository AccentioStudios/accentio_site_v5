import { Icon } from "@accentiostudios/excelsior/react/icon";
import type { PaymentsPage } from "@/feature/core/labs/domain/entity/payments-page.entity";
import { LogoRibbon } from "../client/logo-ribbon.client";

/**
 * What moves the money of a charge: the providers, Pix and the bank transfer.
 *
 * Mercado Pago and Stripe show their own logo, white, the version that both brands ask for on a dark
 * page. The files come from mercadopago.com.br/mp/logo-oficial and stripe.com/newsroom/brand-assets.
 */
export function PaymentsWorksWith({ label, transfer, pause, play }: PaymentsPage["worksWith"]) {
  return (
    <div className="pay-works mt-12 w-full">
      <p id="works-with" className="mb-5 text-foreground/75">
        {label}
      </p>
      <LogoRibbon labelledBy="works-with" pause={pause} play={play}>
        <li>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/labs/payments/logos/mercado-pago.svg" alt="Mercado Pago" width={788} height={199} className="h-7 w-auto" />
        </li>
        <li>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/labs/payments/logos/stripe.svg" alt="Stripe" width={360} height={151} className="h-6 w-auto" />
        </li>
        <li>
          <Icon name="paypal" size={20} />
          PayPal
        </li>
        <li>
          <Icon name="pix" size={20} />
          Pix
        </li>
        <li>
          <Icon name="bank" size={20} />
          {transfer}
        </li>
      </LogoRibbon>
    </div>
  );
}
