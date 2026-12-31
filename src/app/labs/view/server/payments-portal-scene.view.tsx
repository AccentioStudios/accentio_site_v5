import { Icon } from "@accentiostudios/excelsior/react/icon";
import type { PaymentsScenes } from "@/feature/core/labs/domain/entity/payments-page.entity";
import { Cursor, delay, FakeButton, Frame, Heading, SAMPLE, Swap, tap, usd } from "./payments-parts.view";

/** When the customer presses the button, when it is full and when the receipt shows, in seconds. */
const PRESSED = 1.8;
const PAID = PRESSED + 1.6;
const RECEIPT = PAID + 0.6;

/**
 * What the customer does in the Command center, over the film of the portal: it holds the button until
 * the invoice is paid, the way the payment page of Payments asks for it, and its receipt shows on the
 * other side of the card. Its words are the ones of that page.
 */
export function PortalScene({ copy }: { copy: PaymentsScenes }) {
  return (
    <div aria-hidden="true" className="pay-portal lab-cue">
      <div className="pay-portal-invoice">
        <Invoice copy={copy} />
      </div>
      <div style={delay(RECEIPT)} className="pay-portal-receipt">
        <Receipt copy={copy} />
      </div>
    </div>
  );
}

function Invoice({ copy }: { copy: PaymentsScenes }) {
  const { hold, holding, paid } = copy.portal;
  return (
    <Frame elevation={8}>
      <Heading
        icon="file"
        title={<span className="text-[20px] whitespace-nowrap tabular-nums">{usd(SAMPLE.due.amount)}</span>}
        detail={
          <span className="flex flex-wrap justify-between gap-x-2 whitespace-nowrap">
            <span>{SAMPLE.due.number}</span>
            <span>{SAMPLE.card}</span>
          </span>
        }
      />
      <div style={tap(PRESSED)} className="relative">
        <FakeButton className="h-11 w-full rounded-full @max-[15rem]:text-xs">
          <span className="pay-hold absolute inset-0" />
          <Swap
            at={PAID}
            className="relative justify-items-center"
            from={<Swap at={PRESSED} className="justify-items-center" from={hold} to={holding} />}
            to={
              <span className="flex items-center gap-2">
                <Icon name="check" size={16} />
                {paid}
              </span>
            }
          />
        </FakeButton>
        <Cursor hold className="top-7 right-[3%]" />
      </div>
    </Frame>
  );
}

/** The receipt, in the same glass as the invoice. The glass itself comes in, so its blur never breaks. */
function Receipt({ copy }: { copy: PaymentsScenes }) {
  const { receipt, amount, method, sent } = copy.portal;
  const lines = [
    { label: amount, value: usd(SAMPLE.due.amount) },
    { label: method, value: SAMPLE.card },
  ];
  return (
    <Frame elevation={8} className="pay-receipt">
      <Heading icon="check-circle" title={receipt} detail={SAMPLE.due.number} />
      <div className="flex flex-col gap-2">
        {lines.map((line) => (
          <span key={line.label} className="flex items-baseline justify-between gap-3">
            <span className="text-muted-foreground">{line.label}</span>
            <b className="font-medium whitespace-nowrap tabular-nums">{line.value}</b>
          </span>
        ))}
        <span className="mt-1.5 flex items-center gap-2 border-t border-foreground/8 pt-3.5">
          <span style={delay(RECEIPT + 0.7)} className="pay-pop grid flex-none text-success">
            <Icon name="mail" size={16} />
          </span>
          {sent}
        </span>
      </div>
    </Frame>
  );
}
