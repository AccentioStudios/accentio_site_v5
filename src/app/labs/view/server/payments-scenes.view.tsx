import type { CSSProperties, ReactNode } from "react";
import { Badge } from "@accentiostudios/excelsior/react/badge";
import { cn } from "@accentiostudios/excelsior/react/cn";
import { Icon, type IconName } from "@accentiostudios/excelsior/react/icon";
import { WorkStatusIcon } from "@accentiostudios/excelsior/react/work-status-icon";
import { formatDay } from "@/bootstrap/format/dates";
import type { Lang } from "@/bootstrap/i18n/locale";
import type { PaymentsScenes } from "@/feature/core/labs/domain/entity/payments-page.entity";
import { Amount, Cursor, delay, FakeButton, Frame, Heading, Row, Rows, SAMPLE, SuccessIcon, Swap, usd } from "./payments-parts.view";

/*
 * The drawings of the sections of the page of Accentio Payments. Each one starts when the visitor
 * gets to it (`lab-cue` of entrances.css) and plays in a loop while it is on screen (use-cue-loop.vm.ts):
 * its rows come in, the cursor taps, a state changes. With no motion each one stays in its first state.
 */

type Props = { copy: PaymentsScenes; lang: Lang };

/** The ways to pay, with the card the customer saved, and the cursor that pays. */
export function ChargeScene({ copy }: Props) {
  const methods: { icon: IconName; name: ReactNode; detail?: string; chosen?: boolean }[] = [
    { icon: "credit-card", name: copy.pay.methods.card, detail: SAMPLE.card, chosen: true },
    { icon: "pix", name: copy.pay.methods.pix },
    { icon: "paypal", name: copy.pay.methods.paypal },
    { icon: "bank", name: copy.pay.methods.transfer },
  ];
  return (
    <Frame>
      <Heading icon="file" title={`${copy.pay.title} ${SAMPLE.due.number}`} detail={copy.customer} aside={<b className="whitespace-nowrap tabular-nums">{usd(SAMPLE.due.amount)}</b>} />
      <ul className="flex flex-col gap-2">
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
        <Cursor className="top-3 right-[38%]" />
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
          name={SAMPLE.due.number}
          detail={SAMPLE.project}
          end={<Amount value={SAMPLE.due.amount} badge={<Badge variant="soft" tone="warning">{copy.invoices.due}</Badge>} />}
        />
        {SAMPLE.paid.map((invoice, i) => (
          <Row
            key={invoice.number}
            at={0.3 + i * 0.12}
            icon={<SuccessIcon />}
            name={invoice.number}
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
        <Row at={0.27} icon={<Icon name="file" size={16} className="text-muted-foreground" />} name={SAMPLE.project} detail={copy.contracts.sow} end={signed} />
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

/** A part of a bar that grows to `pct` after `at` seconds. */
function grow(pct: number, at: number): CSSProperties {
  return { "--pay-to": `${pct}%`, ...delay(at) } as CSSProperties;
}

/** The deliverables of the project: the bar of what is paid grows, and the cart gets delivered. */
export function ProjectsScene({ copy }: Props) {
  const { deliverables: names, states, payment } = copy.projects;
  const paid = SAMPLE.paid.reduce((sum, invoice) => sum + invoice.amount, 0);
  const tone = { done: "text-success", doing: "text-warning", todo: "text-muted-foreground" } as const;
  const amount = (value: number) => <span className="whitespace-nowrap text-muted-foreground tabular-nums">{usd(value)}</span>;
  return (
    <Frame>
      <Heading icon="project" title={SAMPLE.project} detail={`${copy.customer} · ${copy.projects.summary}`} />
      <div className="mb-2">
        <div className="flex items-baseline justify-between gap-3 text-xs text-muted-foreground">
          <span>
            {copy.projects.paid} <b className="font-medium whitespace-nowrap text-foreground tabular-nums">{usd(paid)}</b>
          </span>
          <span className="whitespace-nowrap tabular-nums">{usd(SAMPLE.value)}</span>
        </div>
        {/* paid, then due, out of the value of the project */}
        <div className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-foreground/10">
          <span className="pay-bar bg-success" style={grow((paid / SAMPLE.value) * 100, 0.6)} />
          <span className="pay-bar bg-warning" style={grow((SAMPLE.due.amount / SAMPLE.value) * 100, 1.6)} />
        </div>
      </div>
      <Rows>
        <Row at={0.15} icon={<WorkStatusIcon status="done" size={16} className={tone.done} />} name={names.discovery} detail={`${states.done} · ${payment.paid}`} end={amount(1_600_00)} />
        <Row at={0.27} icon={<WorkStatusIcon status="done" size={16} className={tone.done} />} name={names.catalog} detail={`${states.done} · ${payment.invoiced}`} end={amount(400_00)} />
        <Row
          at={0.39}
          flash
          icon={<Swap className="*:flex" from={<WorkStatusIcon status="doing" size={16} className={tone.doing} />} to={<WorkStatusIcon status="done" size={16} className={tone.done} />} />}
          name={names.cart}
          detail={<Swap from={states.doing} to={states.done} />}
          end={amount(1_000_00)}
        />
        <Row at={0.51} icon={<WorkStatusIcon status="todo" size={16} className={tone.todo} />} name={names.stores} detail={states.todo} end={amount(1_000_00)} />
      </Rows>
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
            <span style={delay(1.2)} className="pay-pop">
              <Badge variant="soft" tone="brand">{gym.courtesyOf}</Badge>
            </span>
          }
        />
        <Row at={0.39} icon={<Icon name="clock" size={16} className="text-muted-foreground" />} name={lumen.name} detail={`${copy.licenses.cancels} ${formatDay(lumen.cancels, lang)}`} end={<Amount value={lumen.amount} />} />
      </Rows>
    </Frame>
  );
}

/** The Command center of the customer: what it holds, and the invoice the cursor pays. */
export function PortalScene({ copy, areas }: Props & { areas: string[] }) {
  return (
    <Frame elevation={4} className="grid gap-5 p-0 wide:grid-cols-[180px_minmax(0,1fr)]">
      <ul className="flex flex-wrap gap-1 border-b border-foreground/8 p-3 wide:flex-col wide:border-r wide:border-b-0 wide:p-4">
        {areas.map((area, i) => (
          <li key={area} style={delay(0.1 + i * 0.08)} className={cn("pay-in rounded-lg px-3 py-2", i === 0 ? "bg-foreground/8 font-medium" : "text-muted-foreground")}>
            {area}
          </li>
        ))}
      </ul>
      <div className="px-5 pb-5 wide:py-5 wide:pr-6 wide:pl-0">
        <Heading icon="user" title={copy.customer} detail={SAMPLE.card} />
        <div style={delay(0.3)} className="pay-flash flex flex-wrap items-center justify-between gap-4 rounded-xl border border-foreground/10 p-4">
          <span className="flex flex-col gap-1">
            <span className="font-mono text-[13px] text-muted-foreground">{SAMPLE.due.number}</span>
            <b className="font-headline text-[24px] leading-tight font-bold tabular-nums">{usd(SAMPLE.due.amount)}</b>
          </span>
          <span className="relative flex items-center gap-3">
            <Swap className="justify-items-end" from={<Badge variant="soft" tone="warning">{copy.invoices.due}</Badge>} to={<Badge variant="soft" tone="success">{copy.invoices.paid}</Badge>} />
            {/* once paid, the button leaves and only the state stays */}
            <Swap from={<FakeButton ripple>{copy.pay.action}</FakeButton>} to={<span />} />
            <Cursor className="top-3 right-6" />
          </span>
        </div>
        <Rows className="mt-2">
          <Row at={0.45} icon={<Icon name="file" size={16} className="text-muted-foreground" />} name={copy.contracts.amendment} detail={SAMPLE.project} end={<Badge variant="soft" tone="info">{copy.contracts.toSign}</Badge>} />
          <Row at={0.57} icon={<Icon name="key" size={16} className="text-muted-foreground" />} name={SAMPLE.licenses.brisa.name} detail={copy.licenses.title} end={<Amount value={SAMPLE.licenses.brisa.amount} />} />
        </Rows>
      </div>
    </Frame>
  );
}

/** A question to Claude, its answer and the invoice it left as a draft, one after the other. */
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
            <span className="flex items-center justify-between gap-2">
              <b className="font-mono text-[13px] font-medium whitespace-nowrap">{SAMPLE.draft.number}</b>
              <Badge variant="outline" tone="neutral">{copy.agents.draft}</Badge>
            </span>
            <span className="flex items-baseline justify-between gap-2 text-xs text-muted-foreground">
              <span className="min-w-0">{copy.projects.deliverables.cart}</span>
              <span className="whitespace-nowrap text-foreground tabular-nums">{usd(SAMPLE.draft.amount)}</span>
            </span>
          </div>
        </div>
      </div>
    </Frame>
  );
}
