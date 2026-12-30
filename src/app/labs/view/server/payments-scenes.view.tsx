import type { ReactNode } from "react";
import { Badge } from "@accentiostudios/excelsior/react/badge";
import { cn } from "@accentiostudios/excelsior/react/cn";
import { Icon, type IconName } from "@accentiostudios/excelsior/react/icon";
import { Material } from "@accentiostudios/excelsior/react/material";
import { WorkStatusIcon } from "@accentiostudios/excelsior/react/work-status-icon";
import { formatDay } from "@/bootstrap/format/dates";
import { formatMoney } from "@/bootstrap/format/money";
import type { Lang } from "@/bootstrap/i18n/locale";
import type { PaymentsScenes } from "@/feature/core/labs/domain/entity/payments-page.entity";

/*
 * The drawings of the product on the page of Accentio Payments. The sample is made up, the same as
 * in the tour of the Command center (decision 1985 of Payments): never the data of a real customer.
 * Amounts go in cents, and the dates are instants that formatDay writes as the day of São Paulo.
 */
const SAMPLE = {
  card: "Visa •••• 4821",
  project: "SOW-RN/2026-02",
  due: { number: "ACC-2026-0142", amount: 400_00 },
  paid: [
    { number: "ACC-2026-0138", amount: 1_100_00, on: "2026-10-07T15:00:00Z" },
    { number: "ACC-2026-0131", amount: 500_00, on: "2026-09-18T15:00:00Z" },
  ],
  draft: { number: "ACC-2026-0143", amount: 1_000_00 },
  value: 4_000_00,
  contractUntil: "2027-09-30T15:00:00Z",
  licenses: {
    brisa: { name: "Brisa Pro", amount: 49_00, renews: "2026-11-05T15:00:00Z" },
    gym: { name: "Gym", courtesyOf: "Grupo Atlas", until: "2026-12-12T15:00:00Z" },
    lumen: { name: "Lumen Pro", amount: 9_00, cancels: "2026-10-20T15:00:00Z" },
  },
} as const;

const usd = (amount: number) => formatMoney(amount, "USD");

type Props = { copy: PaymentsScenes; lang: Lang };

/** The first screen: the invoice your customer pays, and the notice that the payment came in. */
export function PaymentsHeroScene({ copy, lang }: Props) {
  const [last] = SAMPLE.paid;
  return (
    <div aria-hidden="true" className="payments-hero">
      <Frame className="payments-hero-card">
        <Heading icon="file" title={copy.pay.title} detail={copy.customer} />
        <p className="font-mono text-[13px] text-muted-foreground">{SAMPLE.due.number}</p>
        <p className="mt-1 font-headline text-[34px] leading-tight font-bold tabular-nums">{usd(SAMPLE.due.amount)}</p>
        <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-foreground/10 px-3 py-2.5">
          <span className="flex items-center gap-2.5">
            <Icon name="credit-card" size={16} className="text-muted-foreground" />
            {SAMPLE.card}
          </span>
          <Icon name="check" size={16} className="text-primary" />
        </div>
        <FakeButton className="mt-4 w-full">{copy.pay.action}</FakeButton>
      </Frame>
      <Frame elevation={8} className="payments-hero-notice">
        <Icon name="check-circle" size={18} className="text-success" />
        <span className="flex flex-col gap-0.5">
          <b className="font-medium">{copy.pay.paid}</b>
          <small className="text-xs text-muted-foreground">
            {last.number} · {formatDay(last.on, lang)}
          </small>
        </span>
      </Frame>
    </div>
  );
}

/** The ways to pay, with the card the customer saved. */
export function ChargeScene({ copy }: Props) {
  const methods: { icon: IconName; name: ReactNode; detail?: string; chosen?: boolean }[] = [
    { icon: "credit-card", name: copy.pay.methods.card, detail: SAMPLE.card, chosen: true },
    { icon: "pix", name: copy.pay.methods.pix },
    { icon: "paypal", name: copy.pay.methods.paypal },
    { icon: "bank", name: copy.pay.methods.transfer },
  ];
  return (
    <Frame>
      <Heading icon="file" title={`${copy.pay.title} ${SAMPLE.due.number}`} detail={copy.customer} aside={<b className="tabular-nums">{usd(SAMPLE.due.amount)}</b>} />
      <ul className="flex flex-col gap-2">
        {methods.map((method) => (
          <li
            key={method.icon}
            className={cn(
              "grid grid-cols-[18px_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border px-3 py-2.5",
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
      <FakeButton className="mt-4 w-full">{copy.pay.action}</FakeButton>
    </Frame>
  );
}

export function InvoicesScene({ copy, lang }: Props) {
  return (
    <Frame>
      <Heading icon="file" title={copy.invoices.title} detail={copy.customer} />
      <Rows>
      <Row
        icon={<Icon name="clock" size={16} className="text-warning" />}
        name={SAMPLE.due.number}
        detail={SAMPLE.project}
        end={<Amount value={SAMPLE.due.amount} badge={<Badge variant="soft" tone="warning">{copy.invoices.due}</Badge>} />}
      />
      {SAMPLE.paid.map((invoice) => (
        <Row
          key={invoice.number}
          icon={<Icon name="check-circle" size={16} className="text-success" />}
          name={invoice.number}
          detail={`${copy.invoices.paidOn} ${formatDay(invoice.on, lang)}`}
          end={<Amount value={invoice.amount} />}
        />
      ))}
      </Rows>
    </Frame>
  );
}

export function ContractsScene({ copy, lang }: Props) {
  const until = `${copy.contracts.until} ${formatDay(SAMPLE.contractUntil, lang)}`;
  return (
    <Frame>
      <Heading icon="certificate" title={copy.contracts.title} detail={copy.customer} />
      <Rows>
      <Row icon={<Icon name="file" size={16} className="text-muted-foreground" />} name={copy.contracts.agreement} detail={until} end={<Badge variant="soft" tone="success">{copy.contracts.signed}</Badge>} />
      <Row icon={<Icon name="file" size={16} className="text-muted-foreground" />} name={SAMPLE.project} detail={copy.contracts.sow} end={<Badge variant="soft" tone="success">{copy.contracts.signed}</Badge>} />
      <Row icon={<Icon name="file-plus" size={16} className="text-primary" />} name={copy.contracts.amendment} detail={SAMPLE.project} end={<Badge variant="soft" tone="info">{copy.contracts.toSign}</Badge>} />
      </Rows>
    </Frame>
  );
}

/** The deliverables of the project, with their state and their payment. */
export function ProjectsScene({ copy }: Props) {
  const { deliverables: names, states, payment } = copy.projects;
  const deliverables = [
    { name: names.discovery, status: "done", amount: 1_600_00, paid: payment.paid },
    { name: names.catalog, status: "done", amount: 400_00, paid: payment.invoiced },
    { name: names.cart, status: "doing", amount: 1_000_00 },
    { name: names.stores, status: "todo", amount: 1_000_00 },
  ] as const;
  const paid = SAMPLE.paid.reduce((sum, invoice) => sum + invoice.amount, 0);
  return (
    <Frame>
      <Heading icon="project" title={SAMPLE.project} detail={`${copy.customer} · ${copy.projects.summary}`} />
      <div className="mb-2">
        <div className="flex items-baseline justify-between gap-3 text-xs text-muted-foreground">
          <span>
            {copy.projects.paid} <b className="font-medium text-foreground tabular-nums">{usd(paid)}</b>
          </span>
          <span className="tabular-nums">{usd(SAMPLE.value)}</span>
        </div>
        {/* paid, then due, out of the value of the project */}
        <div className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-foreground/10">
          <span className="bg-success" style={{ width: `${(paid / SAMPLE.value) * 100}%` }} />
          <span className="bg-warning" style={{ width: `${(SAMPLE.due.amount / SAMPLE.value) * 100}%` }} />
        </div>
      </div>
      <Rows>
      {deliverables.map((item) => (
        <Row
          key={item.name}
          icon={<WorkStatusIcon status={item.status} size={16} className={item.status === "done" ? "text-success" : item.status === "doing" ? "text-warning" : "text-muted-foreground"} />}
          name={item.name}
          detail={"paid" in item ? `${states[item.status]} · ${item.paid}` : states[item.status]}
          end={<span className="tabular-nums text-muted-foreground">{usd(item.amount)}</span>}
        />
      ))}
      </Rows>
    </Frame>
  );
}

export function LicensesScene({ copy, lang }: Props) {
  const { brisa, gym, lumen } = SAMPLE.licenses;
  return (
    <Frame>
      <Heading icon="key" title={copy.licenses.title} detail={copy.customer} />
      <Rows>
      <Row icon={<Icon name="check-circle" size={16} className="text-success" />} name={brisa.name} detail={`${copy.licenses.renews} ${formatDay(brisa.renews, lang)}`} end={<Amount value={brisa.amount} />} />
      <Row icon={<Icon name="star" size={16} className="text-primary" />} name={gym.name} detail={`${copy.licenses.courtesy} ${gym.courtesyOf} · ${formatDay(gym.until, lang)}`} end={<Badge variant="soft" tone="brand">{gym.courtesyOf}</Badge>} />
      <Row icon={<Icon name="clock" size={16} className="text-muted-foreground" />} name={lumen.name} detail={`${copy.licenses.cancels} ${formatDay(lumen.cancels, lang)}`} end={<Amount value={lumen.amount} />} />
      </Rows>
    </Frame>
  );
}

/** The Command center of the customer: what it holds, and the invoice to pay. */
export function PortalScene({ copy, areas }: Props & { areas: string[] }) {
  return (
    <Frame elevation={4} className="grid gap-5 p-0 wide:grid-cols-[180px_minmax(0,1fr)]">
      <ul className="flex flex-wrap gap-1 border-b border-foreground/8 p-3 wide:flex-col wide:border-r wide:border-b-0 wide:p-4">
        {areas.map((area, i) => (
          <li key={area} className={cn("rounded-lg px-3 py-2", i === 0 ? "bg-foreground/8 font-medium" : "text-muted-foreground")}>
            {area}
          </li>
        ))}
      </ul>
      <div className="px-5 pb-5 wide:py-5 wide:pr-6 wide:pl-0">
        <Heading icon="user" title={copy.customer} detail={SAMPLE.card} />
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-foreground/10 p-4">
          <span className="flex flex-col gap-1">
            <span className="font-mono text-[13px] text-muted-foreground">{SAMPLE.due.number}</span>
            <b className="font-headline text-[24px] leading-tight font-bold tabular-nums">{usd(SAMPLE.due.amount)}</b>
          </span>
          <span className="flex items-center gap-3">
            <Badge variant="soft" tone="warning">{copy.invoices.due}</Badge>
            <FakeButton>{copy.pay.action}</FakeButton>
          </span>
        </div>
        <Rows className="mt-2">
        <Row icon={<Icon name="file" size={16} className="text-muted-foreground" />} name={copy.contracts.amendment} detail={SAMPLE.project} end={<Badge variant="soft" tone="info">{copy.contracts.toSign}</Badge>} />
        <Row icon={<Icon name="key" size={16} className="text-muted-foreground" />} name={SAMPLE.licenses.brisa.name} detail={copy.licenses.title} end={<Amount value={SAMPLE.licenses.brisa.amount} />} />
        </Rows>
      </div>
    </Frame>
  );
}

/** A question to Claude, its answer and the invoice it left as a draft. */
export function AgentsScene({ copy }: Props) {
  return (
    <Frame className="flex flex-col gap-4">
      <p className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-foreground/8 px-4 py-3">{copy.agents.question}</p>
      <div className="flex gap-3">
        <span className="grid size-7 flex-none place-items-center rounded-lg bg-primary/16 text-primary">
          <Icon name="ai-agent" size={15} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <p className="text-pretty">{copy.agents.answer}</p>
          <div className="grid grid-cols-[18px_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-foreground/10 px-3 py-2.5">
            <Icon name="file" size={16} className="text-muted-foreground" />
            <span className="flex min-w-0 flex-col gap-0.5">
              <b className="font-mono text-[13px] font-medium">{SAMPLE.draft.number}</b>
              <small className="text-xs text-muted-foreground">{copy.projects.deliverables.cart}</small>
            </span>
            <span className="flex items-center gap-2">
              <span className="tabular-nums">{usd(SAMPLE.draft.amount)}</span>
              <Badge variant="outline" tone="neutral">{copy.agents.draft}</Badge>
            </span>
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ---- The parts the drawings share ---- */

function Frame({ children, className, elevation = 2 }: { children: ReactNode; className?: string; elevation?: 2 | 4 | 8 }) {
  return (
    <Material kind="topaz" elevation={elevation} aria-hidden="true" className={cn("rounded-[20px] p-5 text-[14px] leading-[1.35] text-foreground", className)}>
      {children}
    </Material>
  );
}

function Heading({ icon, title, detail, aside }: { icon: IconName; title: ReactNode; detail: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="grid size-8 flex-none place-items-center rounded-lg bg-primary/16 text-primary">
        <Icon name={icon} size={16} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <b className="truncate font-headline text-[15px] font-bold">{title}</b>
        <small className="truncate text-xs text-muted-foreground">{detail}</small>
      </span>
      {aside}
    </div>
  );
}

function Rows({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("divide-y divide-foreground/8", className)}>{children}</div>;
}

function Row({ icon, name, detail, end }: { icon: ReactNode; name: ReactNode; detail: ReactNode; end?: ReactNode }) {
  return (
    <div className="grid grid-cols-[18px_minmax(0,1fr)_auto] items-center gap-3 py-3 last:pb-0">
      {icon}
      <span className="flex min-w-0 flex-col gap-0.5">
        <b className="truncate font-medium">{name}</b>
        <small className="truncate text-xs text-muted-foreground">{detail}</small>
      </span>
      {end ?? <span />}
    </div>
  );
}

function Amount({ value, badge }: { value: number; badge?: ReactNode }) {
  return (
    <span className="flex items-center gap-2">
      {badge}
      <span className="tabular-nums">{usd(value)}</span>
    </span>
  );
}

/** A button of the drawing: it does nothing, and nobody can press it. */
function FakeButton({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 font-semibold whitespace-nowrap text-primary-foreground", className)}>
      {children}
    </span>
  );
}
