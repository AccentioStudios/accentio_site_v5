import type { CSSProperties, ReactNode } from "react";
import { cn } from "@accentiostudios/excelsior/react/cn";
import { Icon, type IconName } from "@accentiostudios/excelsior/react/icon";
import { Material } from "@accentiostudios/excelsior/react/material";
import { formatMoney } from "@/bootstrap/format/money";

/*
 * The parts the drawings of Accentio Payments share: the sample, the card, its rows and the pieces
 * that move. The sample is made up, the same as in the tour of the Command center (decision 1985 of
 * Payments): never the data of a real customer. Amounts go in cents, and the dates are instants that
 * formatDay writes as the day of São Paulo. How each piece moves is in payments.css (`pay-*`).
 */
export const SAMPLE = {
  card: "Visa •••• 4821",
  project: "SOW-RN/2026-02",
  deliverables: 4,
  due: { number: "ACC-2026-0142", amount: 400_00 },
  paid: [
    { number: "ACC-2026-0138", amount: 1_100_00, on: "2026-10-07T15:00:00Z" },
    { number: "ACC-2026-0131", amount: 500_00, on: "2026-09-18T15:00:00Z" },
  ],
  draft: { number: "ACC-2026-0143", amount: 1_000_00 },
  value: 4_000_00,
  /** The four deliverables, which add up to the value of the project. */
  values: { design: 1_600_00, catalog: 400_00, cart: 1_000_00, stores: 1_000_00 },
  /** An invoice to receive 750.00: 2.9 % + 0.30 of the total, 1 % of what is left and 6 % of the total. */
  quote: { number: "ACC-2026-0144", receive: 750_00, fee: 24_44, exchange: 8_08, tax: 49_95 },
  /** When the agent looked at the invoices and left the draft. */
  agent: { read: "2026-10-12T17:02:00Z", draft: "2026-10-12T17:03:00Z" },
  /** What the audit log keeps: a purchase, its payment, and the value of the cart before someone changed it. */
  audit: {
    staff: "Ada Lima",
    provider: "Stripe",
    app: "Brisa",
    before: 900_00,
    at: { purchase: "2026-10-12T14:40:00Z", payment: "2026-10-12T14:41:00Z", value: "2026-10-12T15:24:00Z" },
  },
  paidPct: 40,
  duePct: 10,
  contractUntil: "2027-09-30T15:00:00Z",
  licenses: {
    apps: 3,
    brisa: { name: "Brisa Pro", amount: 49_00, renews: "2026-11-05T15:00:00Z" },
    gym: { name: "Gym", courtesyOf: "Grupo Atlas", until: "2026-12-12T15:00:00Z" },
    lumen: { name: "Lumen Pro", amount: 9_00, cancels: "2026-10-20T15:00:00Z", renews: "2026-11-18T15:00:00Z" },
  },
} as const;

export const usd = (amount: number) => formatMoney(amount, "USD");

/** What the customer pays for the invoice of the quote. */
export const QUOTE_TOTAL = SAMPLE.quote.receive + SAMPLE.quote.fee + SAMPLE.quote.exchange + SAMPLE.quote.tax;

/** When the cursor sends the link of that invoice, in seconds. */
export const SENT = 3.2;

/** When a piece comes in, in seconds from the start of its drawing. */
export function delay(seconds: number): CSSProperties {
  return { "--pay-delay": `${seconds}s` } as CSSProperties;
}

/** When the cursor taps and what depends on it changes, in seconds from the start of the drawing. */
export function tap(seconds?: number): CSSProperties | undefined {
  return seconds === undefined ? undefined : ({ "--pay-tap": `${seconds}s` } as CSSProperties);
}

/** A part of a bar that grows to `pct` after `at` seconds. */
export function grow(pct: number, at: number): CSSProperties {
  return { "--pay-to": `${pct}%`, ...delay(at) } as CSSProperties;
}

/** The card of a drawing, in topaz. Nothing in it moves its opacity: a fade would break the blur. */
export function Frame({ children, className, elevation = 2 }: { children: ReactNode; className?: string; elevation?: 2 | 4 | 8 }) {
  return (
    <Material kind="topaz" elevation={elevation} aria-hidden="true" className={cn("@container rounded-[20px] p-5 max-[399px]:p-4 text-[14px] leading-[1.35] text-foreground", className)}>
      {children}
    </Material>
  );
}

/** The head of a card. Its tile takes the color of the section (`--tone`), blue where there is none. */
export function Heading({ icon, title, detail, aside }: { icon: IconName; title: ReactNode; detail: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="pay-tile grid size-8 flex-none place-items-center rounded-lg @max-[13rem]:hidden">
        <Icon name={icon} size={16} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <b className="line-clamp-2 font-headline text-[15px] font-bold">{title}</b>
        <small className="line-clamp-2 text-xs text-muted-foreground">{detail}</small>
      </span>
      {aside}
    </div>
  );
}

export function Rows({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("divide-y divide-foreground/8", className)}>{children}</div>;
}

/** A row that comes in after `at` seconds. With `flash` it lights up green when its state changes. */
export function Row({ icon, name, detail, end, at = 0, flash, tile }: { icon: ReactNode; name: ReactNode; detail: ReactNode; end?: ReactNode; at?: number; flash?: boolean; tile?: boolean }) {
  return (
    <div
      style={delay(at)}
      className={cn(
        "grid items-center gap-3 rounded-lg py-3 last:pb-0 @max-[22rem]:gap-2 @max-[16rem]:text-[13px] @max-[13rem]:text-xs",
        tile ? "grid-cols-[28px_minmax(0,1fr)_auto]" : "grid-cols-[18px_minmax(0,1fr)_auto]",
        flash ? "pay-flash" : "pay-in",
      )}
    >
      {icon}
      <span className="flex min-w-0 flex-col gap-0.5">
        <b className="line-clamp-2 font-medium">{name}</b>
        <small className="line-clamp-2 text-xs text-muted-foreground @max-[16rem]:line-clamp-none">{detail}</small>
      </span>
      {end ?? <span />}
    </div>
  );
}

/** The number of a document, which breaks at its dashes only in the narrowest drawing. */
export function Code({ children }: { children: ReactNode }) {
  return <span className="@min-[13.5rem]:whitespace-nowrap">{children}</span>;
}

/** An amount, with its badge before it. In a narrow drawing the badge goes under the amount. */
export function Amount({ value, badge }: { value: number; badge?: ReactNode }) {
  return (
    <span className="flex items-center gap-2 @max-[22rem]:flex-col-reverse @max-[22rem]:items-end @max-[22rem]:gap-1">
      {badge}
      <span className="whitespace-nowrap tabular-nums">{usd(value)}</span>
    </span>
  );
}

/** A button of the drawing: it does nothing, and nobody can press it. With `ripple`, the cursor taps it. */
export function FakeButton({ children, className, ripple, secondary }: { children: ReactNode; className?: string; ripple?: boolean; secondary?: boolean }) {
  return (
    <span
      className={cn(
        "relative inline-flex items-center justify-center overflow-hidden whitespace-nowrap",
        secondary
          ? "h-7 rounded-lg border border-foreground/16 bg-foreground/8 px-3 text-[13px] font-medium text-foreground"
          : "h-10 rounded-xl bg-primary px-4 font-semibold text-primary-foreground @max-[13rem]:px-1.5 @max-[13rem]:text-[13px]",
        ripple && "pay-ripple",
        className,
      )}
    >
      {children}
    </span>
  );
}

/**
 * The cursor that comes in and taps a button, or holds it down with `hold`: the arrow of the films, dark
 * with a white edge. `className` puts it over the button.
 */
export function Cursor({ className, hold }: { className: string; hold?: boolean }) {
  return (
    <svg viewBox="0 0 22 22" aria-hidden="true" className={cn("pay-cursor absolute z-3 size-7", hold && "pay-cursor-hold", className)}>
      <path d="M2.4 2.2l17.2 7.3-7.6 2.4-3.1 7.7z" fill="var(--brand-space-blue)" stroke="var(--white)" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

/** Two things in the same place: the first leaves and the second takes its place, at the tap or `at` seconds. With no motion, the first stays. */
export function Swap({ from, to, at, className }: { from: ReactNode; to: ReactNode; at?: number; className?: string }) {
  return (
    <span style={tap(at)} className={cn("grid *:[grid-area:1/1]", className)}>
      <span className="pay-swap-out">{from}</span>
      <span className="pay-swap-in">{to}</span>
    </span>
  );
}

export function SuccessIcon() {
  return <Icon name="check-circle" size={16} className="text-success" />;
}
