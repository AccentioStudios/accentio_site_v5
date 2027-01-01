import type { ReactNode } from "react";
import { Badge } from "@accentiostudios/excelsior/react/badge";
import { cn } from "@accentiostudios/excelsior/react/cn";
import { Icon, type IconName } from "@accentiostudios/excelsior/react/icon";
import { formatDay } from "@/bootstrap/format/dates";
import type { Lang } from "@/bootstrap/i18n/locale";
import type { PaymentsScenes } from "@/feature/core/labs/domain/entity/payments-page.entity";
import { Amount, Code, Cursor, delay, FakeButton, Frame, grow, Heading, QUOTE_TOTAL, Row, Rows, SAMPLE, SuccessIcon, Swap, tap, usd } from "./payments-parts.view";

/*
 * The drawings of the sections of the page of Accentio Payments. Each one starts when the visitor
 * gets to it (`lab-cue` of entrances.css) and plays in a loop while it is on screen (use-cue-loop.vm.ts):
 * its rows come in, the cursor taps, a state changes. With no motion each one stays in its first state.
 */

type Props = { copy: PaymentsScenes; lang: Lang };

/** The page where the customer pays the invoice of the quote: the ways to pay, with the card it saved, and the cursor that pays. */
export function ChargeScene({ copy, className }: Props & { className?: string }) {
  const methods: { icon: IconName; name: ReactNode; detail?: string; chosen?: boolean }[] = [
    { icon: "credit-card", name: copy.pay.methods.card, detail: SAMPLE.card, chosen: true },
    { icon: "pix", name: copy.pay.methods.pix },
    { icon: "paypal", name: copy.pay.methods.paypal },
    { icon: "bank", name: copy.pay.methods.transfer },
  ];
  return (
    <Frame className={cn("flex flex-col", className)}>
      <Heading icon="file" title={copy.pay.title} detail={SAMPLE.quote.number} aside={<b className="whitespace-nowrap tabular-nums @max-[16rem]:-ml-2 @max-[16rem]:text-[13px]">{usd(QUOTE_TOTAL)}</b>} />
      <ul className="flex flex-1 flex-col justify-between gap-2">
        {methods.map((method, i) => (
          <li
            key={method.icon}
            style={delay(0.15 + i * 0.12)}
            className={cn(
              "pay-in grid grid-cols-[18px_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border px-3 py-2.5",
              method.chosen ? "border-primary/60 bg-primary/8" : "border-foreground/8",
            )}
          >
            <Icon name={method.icon} size={16} className={method.chosen ? "text-primary" : "text-muted-foreground"} />
            <span className="flex min-w-0 flex-col gap-0.5">
              <b className="font-medium">{method.name}</b>
              {method.detail && <small className="text-xs text-muted-foreground">{method.detail}</small>}
            </span>
            <span className={cn("size-4 rounded-full border", method.chosen ? "border-[5px] border-primary" : "border-foreground/24")} />
          </li>
        ))}
      </ul>
      <div className="relative mt-4">
        <FakeButton ripple className="w-full">
          <Swap
            className="justify-items-center"
            from={copy.pay.action}
            to={
              <span className="flex items-center gap-2">
                <Icon name="check" size={16} />
                {copy.pay.paid}
              </span>
            }
          />
        </FakeButton>
        <Cursor className="top-3 left-[62%]" />
      </div>
    </Frame>
  );
}

/** The invoices of the customer: the one to pay lights up, the paid ones come in after it. */
export function InvoicesScene({ copy, lang }: Props) {
  return (
    <Frame>
      <Heading icon="file" title={copy.invoices.title} detail={copy.customer} />
      <Rows>
        <Row
          at={0.15}
          flash
          icon={<Icon name="clock" size={16} className="text-warning" />}
          name={<Code>{SAMPLE.due.number}</Code>}
          detail={SAMPLE.project}
          end={<Amount value={SAMPLE.due.amount} badge={<Badge variant="soft" tone="warning">{copy.invoices.due}</Badge>} />}
        />
        {SAMPLE.paid.map((invoice, i) => (
          <Row
            key={invoice.number}
            at={0.3 + i * 0.12}
            icon={<SuccessIcon />}
            name={<Code>{invoice.number}</Code>}
            detail={`${copy.invoices.paidOn} ${formatDay(invoice.on, lang)}`}
            end={<Amount value={invoice.amount} />}
          />
        ))}
      </Rows>
    </Frame>
  );
}

/** The contract, its SOW and an amendment that gets signed. */
export function ContractsScene({ copy, lang }: Props) {
  const until = `${copy.contracts.until} ${formatDay(SAMPLE.contractUntil, lang)}`;
  const signed = <Badge variant="soft" tone="success">{copy.contracts.signed}</Badge>;
  return (
    <Frame>
      <Heading icon="certificate" title={copy.contracts.title} detail={copy.customer} />
      <Rows>
        <Row at={0.15} icon={<Icon name="file" size={16} className="text-muted-foreground" />} name={copy.contracts.agreement} detail={until} end={signed} />
        <Row at={0.27} icon={<Icon name="file" size={16} className="text-muted-foreground" />} name={<Code>{SAMPLE.project}</Code>} detail={copy.contracts.sow} end={signed} />
        <Row
          at={0.39}
          flash
          icon={<Swap className="*:flex" from={<Icon name="file-plus" size={16} className="text-primary" />} to={<SuccessIcon />} />}
          name={copy.contracts.amendment}
          detail={SAMPLE.project}
          end={<Swap className="justify-items-end" from={<Badge variant="soft" tone="info">{copy.contracts.toSign}</Badge>} to={signed} />}
        />
      </Rows>
    </Frame>
  );
}

/** When the invoice of the deliverable goes out and when its payment comes in, in seconds. */
const ISSUED = 1.7;
const PAID = 3.7;

/**
 * The deliverable the wide card lifts from its project: the cursor issues its invoice, the bar fills
 * with what is billed, and then the payment of the customer covers it.
 */
export function ProjectsScene({ copy }: Props) {
  const { number, amount } = SAMPLE.draft;
  const badge = (tone: "warning" | "success", text: string) => <Badge variant="soft" tone={tone}>{text}</Badge>;
  return (
    <Frame elevation={8}>
      <Heading icon="check-circle" title={copy.projects.cart} detail={`${copy.projects.done} · ${SAMPLE.project}`} />
      <div className="mb-4">
        <span className="flex flex-wrap items-baseline justify-between gap-x-3 whitespace-nowrap text-muted-foreground @max-[18rem]:gap-x-2 tabular-nums">
          <b className="font-headline text-[20px] font-bold text-foreground @max-[18rem]:text-[17px]">
            <Swap at={PAID} from={usd(0)} to={usd(amount)} />
          </b>
          <span className="@max-[18rem]:text-xs">
            {copy.projects.of} {usd(amount)}
          </span>
        </span>
        {/* what is billed, then what is paid over it */}
        <span className="relative mt-2.5 block h-1.5 overflow-hidden rounded-full bg-foreground/10">
          <span className="pay-bar pay-bar-late absolute inset-y-0 left-0 bg-info" style={grow(100, ISSUED + 0.2)} />
          <span className="pay-bar pay-bar-late absolute inset-y-0 left-0 bg-success" style={grow(100, PAID)} />
        </span>
      </div>
      <div style={tap(ISSUED)} className="relative">
        <Swap
          className="*:flex *:items-center"
          from={<FakeButton ripple className="w-full">{copy.projects.issue}</FakeButton>}
          to={
            <span style={tap(PAID)} className="pay-flash grid min-h-11 w-full grid-cols-[18px_minmax(0,1fr)_auto] items-center gap-3 rounded-lg">
              <Icon name="file" size={16} className="text-muted-foreground" />
              <span className="flex min-w-0 flex-col gap-0.5">
                <b className="font-mono text-[13px] font-medium">{number}</b>
                <small className="text-xs text-muted-foreground">
                  <Swap from={SAMPLE.project} to={SAMPLE.card} />
                </small>
              </span>
              <Swap className="justify-items-end" from={badge("warning", copy.invoices.due)} to={badge("success", copy.invoices.paid)} />
            </span>
          }
        />
        <Cursor className="top-4 left-[70%]" />
      </div>
    </Frame>
  );
}

/** The licenses of the apps of the customer, one of them a courtesy. */
export function LicensesScene({ copy, lang }: Props) {
  const { brisa, gym, lumen } = SAMPLE.licenses;
  return (
    <Frame>
      <Heading icon="key" title={copy.licenses.title} detail={copy.customer} />
      <Rows>
        <Row at={0.15} icon={<SuccessIcon />} name={brisa.name} detail={`${copy.licenses.renews} ${formatDay(brisa.renews, lang)}`} end={<Amount value={brisa.amount} />} />
        <Row
          at={0.27}
          flash
          icon={<Icon name="star" size={16} className="text-primary" />}
          name={gym.name}
          detail={`${copy.licenses.courtesy} ${gym.courtesyOf} · ${formatDay(gym.until, lang)}`}
          end={
            <span style={delay(1.2)} className="pay-pop @max-[22rem]:hidden">
              <Badge variant="soft" tone="brand">{gym.courtesyOf}</Badge>
            </span>
          }
        />
        <Row at={0.39} icon={<Icon name="clock" size={16} className="text-muted-foreground" />} name={lumen.name} detail={`${copy.licenses.cancels} ${formatDay(lumen.cancels, lang)}`} end={<Amount value={lumen.amount} />} />
      </Rows>
    </Frame>
  );
}

/** A question to the AI of the company, its answer and the invoice it left as a draft, one after the other. */
export function AgentsScene({ copy }: Props) {
  return (
    <Frame className="flex flex-col gap-4">
      <p style={delay(0.15)} className="pay-in max-w-[85%] self-end rounded-2xl rounded-br-md bg-foreground/8 px-4 py-3">
        {copy.agents.question}
      </p>
      <div className="flex gap-3">
        <span style={delay(0.9)} className="pay-pop pay-tile grid size-7 flex-none place-items-center rounded-lg">
          <Icon name="ai-agent" size={15} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <p style={delay(1.1)} className="pay-in text-pretty">
            {copy.agents.answer}
          </p>
          {/* the draft in two lines: its number and its state, then what it charges and how much */}
          <div style={delay(1.9)} className="pay-pop grid grid-cols-[18px_minmax(0,1fr)] gap-x-3 gap-y-1 rounded-xl border border-foreground/10 px-3 py-2.5">
            <Icon name="file" size={16} className="row-span-2 mt-0.5 text-muted-foreground" />
            <span className="flex items-center justify-between gap-x-2 gap-y-1 @max-[18rem]:flex-wrap">
              <b className="font-mono text-[13px] font-medium whitespace-nowrap">{SAMPLE.draft.number}</b>
              <Badge variant="outline" tone="neutral">{copy.agents.draft}</Badge>
            </span>
            <span className="flex items-baseline justify-between gap-x-2 text-xs text-muted-foreground @max-[18rem]:flex-wrap">
              <span className="min-w-0">{copy.projects.cart}</span>
              <span className="whitespace-nowrap text-foreground tabular-nums">{usd(SAMPLE.draft.amount)}</span>
            </span>
          </div>
        </div>
      </div>
    </Frame>
  );
}
