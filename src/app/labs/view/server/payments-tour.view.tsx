import { Avatar } from "@accentiostudios/excelsior/react/avatar";
import { Badge } from "@accentiostudios/excelsior/react/badge";
import { Icon } from "@accentiostudios/excelsior/react/icon";
import { ProgressRing } from "@accentiostudios/excelsior/react/progress-ring";
import { WorkStatusIcon } from "@accentiostudios/excelsior/react/work-status-icon";
import type { CSSProperties, ReactNode } from "react";
import { formatDay } from "@/bootstrap/format/dates";
import type { Lang } from "@/bootstrap/i18n/locale";
import { fill } from "@/bootstrap/format/template";
import type { PaymentsScenes, PaymentsTour as TourCopy } from "@/feature/core/labs/domain/entity/payments-page.entity";
import { PaymentsTour, type TourScene } from "../client/payments-tour.client";
import { Cursor, delay, FakeButton, Heading, Row, SAMPLE, SuccessIcon, Swap, usd } from "./payments-parts.view";

/*
 * The tour of the first screen, the same as on the entrance of the Command center (ACC-233 of
 * Payments): Invoices, Projects, Payments and Licenses play on their own, with the times of that
 * tour. Showcase of Excelsior puts the topaz, the titles, the bars and the pause; each card here
 * puts what is inside it. The cards render on the server and the tour plays them on the client.
 */

type Props = { tour: TourCopy; scenes: PaymentsScenes; lang: Lang };

/** The notice is after the cursor taps the button. */
const NOTICE_DELAY_MS = 3250;

export function PaymentsHeroTour({ tour, scenes, lang }: Props) {
  const list: TourScene[] = [
    { ...tour.invoices, duration: 4100, tilt: 4, card: <InvoicesCard {...{ tour, scenes, lang }} />, notice: <Notice title={tour.invoices.notice} detail={`${usd(SAMPLE.due.amount)} · ${SAMPLE.card}`} />, noticeDelay: NOTICE_DELAY_MS },
    { ...tour.projects, duration: 4000, card: <ProjectsCard {...{ tour, scenes, lang }} /> },
    { ...tour.payments, duration: 3300, card: <PaymentsCard {...{ tour, scenes, lang }} /> },
    { ...tour.licenses, duration: 4100, card: <LicensesCard {...{ tour, scenes, lang }} />, notice: <Notice title={tour.licenses.notice} detail={`${SAMPLE.licenses.lumen.name} · ${SAMPLE.card}`} />, noticeDelay: NOTICE_DELAY_MS },
  ];
  return (
    <div className="payments-hero">
      <PaymentsTour scenes={list} label={tour.label} roleDescription={tour.roleDescription} bar={tour.bar} pauseLabel={tour.pause} resumeLabel={tour.resume} />
    </div>
  );
}

const STRIPE = "grid grid-cols-[18px_minmax(0,1fr)_auto] items-center gap-3 rounded-xl py-2.75 pr-3 pl-3.5 text-[13px] leading-[1.2]";

function InvoicesCard({ tour, scenes, lang }: Props) {
  const due = usd(SAMPLE.due.amount);
  return (
    <>
      <Heading icon="file" title={tour.invoices.title} detail={scenes.customer} />
      <div className="pay-pending relative mb-1.5 rounded-xl">
        <div className={`${STRIPE} pay-pending-due border border-warning/35 bg-warning/10`}>
          <Icon name="file" size={16} className="text-warning" />
          <span className="flex min-w-0 flex-col gap-0.5">
            <b className="font-medium">{fill(tour.invoices.pending, { number: SAMPLE.due.number })}</b>
            <small className="block text-xs text-muted-foreground">
              {scenes.projects.deliverables.catalog} · {due}
            </small>
          </span>
          <FakeButton ripple className="h-7.5 rounded-lg px-3.5 text-[13px]">
            {scenes.pay.action}
          </FakeButton>
        </div>
        <div className={`${STRIPE} pay-pending-paid absolute inset-0 border border-success/35 bg-[color-mix(in_srgb,var(--success)_12%,var(--background))]`}>
          <SuccessIcon />
          <span className="flex min-w-0 flex-col gap-0.5">
            <b className="font-medium">{fill(tour.invoices.paid, { number: SAMPLE.due.number })}</b>
            <small className="block text-xs text-muted-foreground">{fill(tour.invoices.received, { amount: due })}</small>
          </span>
          <Badge variant="soft" tone="success">
            {tour.invoices.paidBadge}
          </Badge>
        </div>
        <Cursor className="top-5.5 right-6.5" />
      </div>
      {SAMPLE.paid.map((invoice, i) => (
        <Row
          key={invoice.number}
          at={0.3 + i * 0.12}
          icon={<SuccessIcon />}
          name={fill(tour.invoices.row, { number: invoice.number })}
          detail={fill(tour.invoices.paidOn, { date: formatDay(invoice.on, lang) })}
          end={<span className="font-medium whitespace-nowrap tabular-nums">{usd(invoice.amount)}</span>}
        />
      ))}
    </>
  );
}

function ProjectsCard({ tour, scenes }: Props) {
  const { deliverables: names, states } = scenes.projects;
  return (
    <>
      <Heading
        icon="project"
        title={scenes.customer}
        detail={fill(tour.projects.summary, { code: SAMPLE.project, count: SAMPLE.deliverables })}
        aside={
          <span className="inline-flex h-6.5 flex-none items-center gap-1.5 rounded-lg border border-foreground/10 px-2.25 text-xs text-muted-foreground">
            {tour.projects.payChip}
            <b className="font-medium text-foreground">{SAMPLE.paidPct}%</b>
          </span>
        }
      />
      <Row at={0.15} icon={<WorkStatusIcon status="done" size={16} />} name={names.discovery} detail={states.done} end={<Badge variant="soft" tone="success">{scenes.projects.payment.paid}</Badge>} />
      <Row at={0.27} icon={<WorkStatusIcon status="done" size={16} />} name={names.catalog} detail={states.done} end={<Badge variant="soft" tone="warning">{scenes.projects.payment.invoiced}</Badge>} />
      <Row
        at={0.39}
        flash
        icon={<Swap className="*:flex" from={<WorkStatusIcon status="doing" size={16} />} to={<WorkStatusIcon status="done" size={16} />} />}
        name={names.cart}
        detail={<Swap from={states.doing} to={tour.projects.justDelivered} />}
        end={
          <span className="pay-swap-in">
            <Badge variant="soft" tone="success">{states.done}</Badge>
          </span>
        }
      />
      <Row at={0.51} icon={<WorkStatusIcon status="todo" size={16} />} name={names.stores} detail={states.todo} />
    </>
  );
}

function Stat({ dot, label, value, at }: { dot: string; label: string; value: number; at: number }) {
  return (
    <span style={delay(at)} className="pay-in flex items-center justify-between gap-2.5 text-[13px] text-muted-foreground">
      <span>
        <span className={`mr-2 inline-block size-2 rounded-full ${dot}`} />
        {label}
      </span>
      <b className="font-medium whitespace-nowrap text-foreground tabular-nums">{usd(value)}</b>
    </span>
  );
}

function PaymentsCard({ tour, scenes }: Props) {
  const rest = 100 - SAMPLE.paidPct - SAMPLE.duePct;
  const paid = SAMPLE.paid.reduce((sum, invoice) => sum + invoice.amount, 0);
  const grow = (pct: number, at: number) => ({ "--pay-to": `${pct}%`, ...delay(at) }) as CSSProperties;
  return (
    <>
      <Heading icon="bank-note" title={scenes.customer} detail={tour.payments.progress} />
      <div className="mt-1 flex items-center gap-5.5 max-[520px]:flex-col max-[520px]:items-stretch">
        <span style={delay(0.15)} className="pay-pop flex-none max-[520px]:self-center">
          <ProgressRing value={SAMPLE.paidPct} caption={tour.payments.ring} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <Stat dot="bg-success" label={tour.payments.collected} value={paid} at={0.5} />
          <Stat dot="bg-warning" label={tour.payments.billed} value={SAMPLE.due.amount} at={0.62} />
          <Stat dot="bg-foreground/20" label={tour.payments.value} value={SAMPLE.value} at={0.74} />
        </div>
      </div>
      <div className="mt-4.5 flex h-2 overflow-hidden rounded bg-foreground/8">
        <span style={grow(SAMPLE.paidPct, 0.9)} className="pay-bar h-full bg-success" />
        <span style={grow(SAMPLE.duePct, 1.9)} className="pay-bar h-full bg-warning" />
      </div>
      <div style={delay(2.1)} className="pay-in mt-2.5 flex flex-wrap gap-x-3.5 text-xs text-muted-foreground">
        <span>{fill(tour.payments.paid, { pct: SAMPLE.paidPct })}</span>
        <span>{fill(tour.payments.invoiced, { pct: SAMPLE.duePct })}</span>
        <span>{fill(tour.payments.toInvoice, { pct: rest })}</span>
      </div>
    </>
  );
}

function Tile({ letter, gradient }: { letter: string; gradient: "indigo" | "indigo-red" | "creative" }) {
  return <Avatar alt="" name={letter} size={28} shape="square" gradient={`var(--gradient-${gradient})`} />;
}

function LicensesCard({ tour, scenes, lang }: Props) {
  const { apps, brisa, gym, lumen } = SAMPLE.licenses;
  const renews = (amount: number, at: string) => fill(tour.licenses.renewsOn, { amount: usd(amount), date: formatDay(at, lang) });
  const active = <Badge variant="soft" tone="success">{tour.licenses.active}</Badge>;
  return (
    <>
      <Heading
        icon="key"
        title={scenes.licenses.title}
        detail={<Swap from={fill(tour.licenses.renewsOne, { apps, count: 1 })} to={fill(tour.licenses.renewsOther, { apps, count: 2 })} />}
      />
      <Row tile at={0.15} icon={<Tile letter="D" gradient="indigo" />} name={brisa.name} detail={renews(brisa.amount, brisa.renews)} end={active} />
      <Row
        tile
        at={0.27}
        icon={<Tile letter="B" gradient="indigo-red" />}
        name={tour.licenses.gym}
        detail={fill(tour.licenses.courtesy, { app: gym.courtesyOf, date: formatDay(gym.until, lang) })}
        end={<Badge variant="soft" tone="info">{tour.licenses.courtesyBadge}</Badge>}
      />
      <Row
        tile
        flash
        at={0.39}
        icon={<Tile letter="O" gradient="creative" />}
        name={lumen.name}
        detail={<Swap from={fill(tour.licenses.cancelsOn, { amount: usd(lumen.amount), date: formatDay(lumen.cancels, lang) })} to={renews(lumen.amount, lumen.renews)} />}
        end={
          <span className="relative">
            <Swap className="justify-items-end" from={<FakeButton ripple secondary>{tour.licenses.resume}</FakeButton>} to={active} />
            <Cursor className="top-2 right-1.5" />
          </span>
        }
      />
    </>
  );
}

/** What the notice says: Showcase puts its topaz and sets it over the corner of the card. */
function Notice({ title, detail }: { title: ReactNode; detail: ReactNode }) {
  return (
    <>
      <SuccessIcon />
      <span className="flex flex-col gap-px">
        <b className="font-medium">{title}</b>
        <small className="block text-xs leading-[1.2] text-muted-foreground">{detail}</small>
      </span>
    </>
  );
}
