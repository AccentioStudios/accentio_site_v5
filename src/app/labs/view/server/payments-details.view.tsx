import type { ReactNode } from "react";
import { Badge } from "@accentiostudios/excelsior/react/badge";
import { cn } from "@accentiostudios/excelsior/react/cn";
import { Icon } from "@accentiostudios/excelsior/react/icon";
import { WorkStatusIcon, type WorkStatus } from "@accentiostudios/excelsior/react/work-status-icon";
import { formatDay, formatDayTime } from "@/bootstrap/format/dates";
import type { Lang } from "@/bootstrap/i18n/locale";
import type { PaymentsScenes } from "@/feature/core/labs/domain/entity/payments-page.entity";
import { QrCode } from "../maneki-qr.view";
import { Amount, Code, Cursor, delay, FakeButton, Frame, grow, Heading, QUOTE_TOTAL, Row, Rows, SAMPLE, SENT, SuccessIcon, Swap, tap, usd } from "./payments-parts.view";

/*
 * The drawings that only the window of a part shows, next to the one of its card
 * (payments-scenes.view.tsx). They use the same sample and move the same way.
 */

type Props = { copy: PaymentsScenes; lang: Lang };

/** A button of the drawing that says what it did after the cursor taps it. */
function TapButton({ from, to }: { from: ReactNode; to: ReactNode }) {
  return (
    <div className="relative">
      <FakeButton ripple secondary className="h-9 w-full">
        <Swap
          className="justify-items-center"
          from={from}
          to={
            <span className="flex items-center gap-2">
              <Icon name="check" size={14} className="text-success" />
              {to}
            </span>
          }
        />
      </FakeButton>
      <Cursor className="top-3 left-[78%] max-rail:left-[86%]" />
    </div>
  );
}

/** Pix: its QR code, or the code to copy and paste. The QR opens this page, it charges nothing. */
export function PixDetail({ copy, lang }: Props) {
  const { title, copy: action, copied } = copy.details.pix;
  return (
    <Frame className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
      <span className="grid size-28 place-items-center rounded-xl bg-white p-2.5 text-black @max-[16rem]:size-20 @max-[16rem]:p-2">
        <QrCode value={`https://accentiostudios.com/${lang}/labs/payments`} />
      </span>
      <div className="flex min-w-0 flex-col gap-3">
        <span className="flex items-center gap-2 font-headline text-[15px] font-bold">
          <Icon name="pix" size={16} className="pay-tone flex-none" />
          {title}
        </span>
        <span className="truncate font-mono text-xs text-muted-foreground">00020126580014br.gov.bcb.pix</span>
        <TapButton from={action} to={copied} />
      </div>
    </Frame>
  );
}

/** A bank transfer: how much to send and the reference that tells whose it is. */
export function TransferDetail({ copy }: Props) {
  const { amount, reference } = copy.details.transfer;
  const lines = [
    { label: amount, value: usd(SAMPLE.due.amount) },
    { label: reference, value: SAMPLE.due.number },
  ];
  return (
    <Frame>
      <Heading icon="bank" title={copy.pay.methods.transfer} detail={copy.customer} />
      <Rows>
        {lines.map((line, i) => (
          <div key={line.label} style={delay(0.15 + i * 0.12)} className="pay-in flex items-center justify-between gap-3 py-2.5 last:pb-0">
            <span className="flex min-w-0 flex-col gap-0.5">
              <small className="text-xs text-muted-foreground">{line.label}</small>
              <b className="font-medium tabular-nums">{line.value}</b>
            </span>
            <Icon name="copy" size={16} className="flex-none text-muted-foreground" />
          </div>
        ))}
      </Rows>
    </Frame>
  );
}

/** How Payments gets to the total: what the company receives, and what goes on top of it. Then the link to pay it goes out. */
export function TotalDetail({ copy, className }: Props & { className?: string }) {
  const words = copy.details.total;
  const { number, receive, fee, exchange, tax } = SAMPLE.quote;
  const lines = [
    { label: words.fee, value: fee },
    { label: words.exchange, value: exchange },
    { label: words.tax, value: tax },
  ];
  return (
    <Frame className={cn("flex flex-col", className)}>
      <Heading icon="file" title={copy.customer} detail={number} />
      <div className="mb-1 flex flex-col gap-1">
        <small className="text-xs text-muted-foreground">{words.receive}</small>
        <span className="flex h-11 items-center rounded-xl border border-primary/60 bg-primary/8 px-3.5 font-headline text-[17px] font-bold tabular-nums">{usd(receive)}</span>
      </div>
      <Rows>
        {lines.map((line, i) => (
          <div key={line.label} style={delay(0.6 + i * 0.35)} className="pay-in flex items-center justify-between gap-3 py-2.5">
            <span className="text-muted-foreground">{line.label}</span>
            <span className="whitespace-nowrap tabular-nums">+ {usd(line.value)}</span>
          </div>
        ))}
        <div style={delay(1.8)} className="pay-in flex items-baseline justify-between gap-3 pt-3.5">
          <b className="font-medium">{words.pays}</b>
          <b className="font-headline text-[20px] font-bold whitespace-nowrap tabular-nums @max-[18rem]:text-[17px]">{usd(QUOTE_TOTAL)}</b>
        </div>
      </Rows>
      <div style={tap(SENT)} className="relative mt-auto pt-4">
        <FakeButton ripple className="w-full">
          <Swap
            className="justify-items-center"
            from={copy.pay.send}
            to={
              <span className="flex items-center gap-2">
                <Icon name="check" size={16} />
                {copy.pay.sent}
              </span>
            }
          />
        </FakeButton>
        <Cursor className="top-7 left-[78%]" />
      </div>
    </Frame>
  );
}

/** The same invoice in the three languages, each one with its own name. */
export function LanguagesDetail() {
  const versions = [
    { name: "Factura", language: "Español" },
    { name: "Fatura", language: "Português" },
    { name: "Invoice", language: "English" },
  ];
  return (
    <Frame>
      <Rows className="-mt-3">
        {versions.map((version, i) => (
          <Row
            key={version.language}
            at={0.15 + i * 0.2}
            icon={<Icon name="file" size={16} className="pay-tone" />}
            name={version.name}
            detail={version.language}
            end={<span className="font-mono text-xs text-muted-foreground"><Code>{SAMPLE.due.number}</Code></span>}
          />
        ))}
      </Rows>
    </Frame>
  );
}

/** The contract that ends soon, and the email that says so. */
export function DeadlineDetail({ copy, lang }: Props) {
  const { ends, left, notice } = copy.details.deadline;
  return (
    <Frame>
      <Heading icon="calendar" title={copy.contracts.agreement} detail={`${ends} ${formatDay(SAMPLE.contractUntil, lang)}`} />
      <div style={delay(0.9)} className="pay-pop flex items-center gap-3 rounded-xl border border-foreground/10 px-3 py-2.5">
        <Icon name="mail" size={16} className="pay-tone flex-none" />
        <span className="flex min-w-0 flex-col gap-0.5">
          <b className="font-medium">{left}</b>
          <small className="text-xs text-muted-foreground">{notice}</small>
        </span>
      </div>
    </Frame>
  );
}

/** The SOW that goes to Google Drive with one tap. */
export function DriveDetail({ copy }: Props) {
  return (
    <Frame>
      <Heading icon="file" title={<Code>{SAMPLE.project}</Code>} detail={copy.contracts.sow} />
      <TapButton from={copy.details.drive.save} to={copy.details.drive.saved} />
    </Frame>
  );
}

/** The deliverables of the project, each one with its state, its value and its payment. */
export function DeliverablesDetail({ copy }: Props) {
  const words = copy.details.project;
  const { design, catalog, cart, stores } = SAMPLE.values;
  const done = copy.projects.done;
  const rows: { name: string; status: WorkStatus; state: string; value: number; badge?: ReactNode }[] = [
    { name: words.design, status: "done", state: done, value: design, badge: <Badge variant="soft" tone="success">{copy.invoices.paid}</Badge> },
    { name: words.catalog, status: "done", state: done, value: catalog, badge: <Badge variant="soft" tone="warning">{copy.invoices.due}</Badge> },
    { name: copy.projects.cart, status: "done", state: done, value: cart },
    { name: words.stores, status: "doing", state: words.doing, value: stores },
  ];
  return (
    <Frame>
      <Heading icon="briefcase" title={words.deliverables} detail={SAMPLE.project} />
      <Rows>
        {rows.map((row, i) => (
          <Row key={row.name} at={0.15 + i * 0.12} icon={<WorkStatusIcon status={row.status} size={16} />} name={row.name} detail={row.state} end={<Amount value={row.value} badge={row.badge} />} />
        ))}
      </Rows>
    </Frame>
  );
}

/** The budget of the project: what is paid, what waits for its payment and what has no invoice yet. */
export function BudgetDetail({ copy }: Props) {
  const words = copy.details.project;
  const { design, catalog, cart, stores } = SAMPLE.values;
  const parts = [
    { label: words.paid, value: design, color: "bg-success" },
    { label: words.due, value: catalog, color: "bg-warning" },
    { label: words.left, value: cart + stores, color: "bg-foreground/24" },
  ];
  return (
    <Frame>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <span className="text-muted-foreground">{words.budget}</span>
        <b className="font-headline text-[20px] font-bold whitespace-nowrap tabular-nums @max-[18rem]:text-[17px]">{usd(SAMPLE.value)}</b>
      </div>
      <span className="relative mb-1.5 block h-2 overflow-hidden rounded-full bg-foreground/10">
        <span className="pay-bar absolute inset-y-0 left-0 bg-warning" style={grow(SAMPLE.paidPct + SAMPLE.duePct, 0.5)} />
        <span className="pay-bar absolute inset-y-0 left-0 bg-success" style={grow(SAMPLE.paidPct, 0.3)} />
      </span>
      {parts.map((part) => (
        <div key={part.label} className="flex items-center gap-2.5 pt-2">
          <span className={cn("h-3 w-1 rounded-full", part.color)} />
          <span className="flex-1 text-muted-foreground">{part.label}</span>
          <span className="whitespace-nowrap tabular-nums">{usd(part.value)}</span>
        </div>
      ))}
    </Frame>
  );
}

/** What an app asks Payments, with the SDK. The app and its grant are the ones of the sample. */
export function CodeDetail() {
  return (
    <Frame className="font-mono text-[13px] leading-[1.7] @max-[22rem]:text-[11.5px]">
      <p className="text-muted-foreground">
        <span className="pay-tone">const</span> {"{ grants } ="}
      </p>
      <p className="pl-4">
        <span className="pay-tone">await</span> payments.entitlements
      </p>
      <p className="pl-8">
        .get(<span className="text-success">{"\"org_ruta_norte\""}</span>)
      </p>
      <div style={delay(1)} className="pay-pop mt-3 flex items-center justify-between gap-3 border-t border-foreground/8 pt-3">
        <span>brisa:pro</span>
        <SuccessIcon />
      </div>
    </Frame>
  );
}

/** The card saved in one app pays the license of another. */
export function SavedCardDetail({ copy }: Props) {
  const { savedIn, pay } = copy.details.savedCard;
  const { brisa, lumen } = SAMPLE.licenses;
  return (
    <Frame>
      <Heading icon="credit-card" title={SAMPLE.card} detail={`${savedIn} ${brisa.name}`} />
      <TapButton from={`${pay} ${lumen.name} · ${usd(lumen.amount)}`} to={copy.pay.paid} />
    </Frame>
  );
}

/** What the company lets the agent do. Issuing invoices stays off. */
export function AccessDetail({ copy }: Props) {
  const words = copy.details.access;
  const rules = [
    { name: words.read, on: true },
    { name: words.draft, on: true },
    { name: words.issue, on: false },
  ];
  return (
    <Frame>
      <Heading icon="ai-agent" title={words.agent} detail={words.title} />
      <Rows>
        {rules.map((rule, i) => (
          <div key={rule.name} style={delay(0.15 + i * 0.12)} className="pay-in flex items-center justify-between gap-3 py-2.5 last:pb-0">
            <span className={rule.on ? undefined : "text-muted-foreground"}>{rule.name}</span>
            <span className={cn("flex h-5 w-9 flex-none items-center rounded-full p-0.5", rule.on ? "justify-end bg-primary" : "bg-foreground/16")}>
              <span className={cn("size-4 rounded-full", rule.on ? "bg-primary-foreground" : "bg-foreground/60")} />
            </span>
          </div>
        ))}
      </Rows>
    </Frame>
  );
}

/** What the agent did, with its day and its time. */
export function LogDetail({ copy, lang }: Props) {
  const words = copy.details.log;
  const entries = [
    { text: words.read, at: SAMPLE.agent.read },
    { text: `${words.draft} ${SAMPLE.draft.number}`, at: SAMPLE.agent.draft },
  ];
  return (
    <Frame>
      <Heading icon="clock" title={words.title} detail={copy.customer} />
      <Rows>
        {entries.map((entry, i) => (
          <Row
            key={entry.at}
            at={0.15 + i * 0.4}
            icon={<Icon name={i === 0 ? "eye" : "file-plus"} size={16} className="pay-tone" />}
            name={entry.text}
            detail={formatDayTime(entry.at, lang)}
          />
        ))}
      </Rows>
    </Frame>
  );
}
