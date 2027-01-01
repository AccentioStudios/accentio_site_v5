import type { CSSProperties, ReactNode } from "react";
import { Avatar } from "@accentiostudios/excelsior/react/avatar";
import { cn } from "@accentiostudios/excelsior/react/cn";
import { Icon } from "@accentiostudios/excelsior/react/icon";
import { formatTime } from "@/bootstrap/format/dates";
import type { Lang } from "@/bootstrap/i18n/locale";
import type { PaymentsScenes } from "@/feature/core/labs/domain/entity/payments-page.entity";
import { delay, Frame, Heading, SAMPLE, usd } from "./payments-parts.view";

/** When each action lands on the list and when the last one opens, in seconds. */
const PURCHASE = 0.2;
const PAYMENT = 1.2;
const VALUE = 2.5;
const OPEN = 3.5;
const STRUCK = 4.3;
const REPLACED = 4.6;

/** The height of an action and of its change, in px: what comes in on top pushes the rest down by them. */
const ACTION = 52;
const CHANGE = 78;

/**
 * The audit log as it fills: an app, a payment provider and a person leave their action, each one on
 * top of the one before, and the last one opens with the amount before and after. The verbs are the
 * ones of the audit page of Payments. With no motion it shows the whole list, the change open.
 */
export function AuditScene({ copy, lang }: { copy: PaymentsScenes; lang: Lang }) {
  const words = copy.audit;
  const { staff, provider, app, before, at } = SAMPLE.audit;
  return (
    <Frame>
      <Heading icon="shield-tick" title={words.title} detail={copy.customer} />
      <Action at={VALUE} mark={<Avatar alt="" name={staff} size={32} />} who={staff} did={words.value} time={formatTime(at.value, lang)} />
      <div style={{ ...delay(OPEN), height: CHANGE }} className="pay-unfold relative pl-11">
        <Line className="-top-1.5 bottom-1.5" />
        <div className="grid h-[62px] grid-cols-2 @max-[18rem]:grid-cols-1 overflow-hidden rounded-xl border border-foreground/10">
          <Value label={words.before} className="bg-destructive/12">
            <span style={delay(STRUCK)} className="pay-strike relative text-muted-foreground">{usd(before)}</span>
          </Value>
          <Value label={words.after} style={delay(REPLACED)} className="pay-wipe bg-success/14">
            <b className="font-medium">{usd(SAMPLE.values.cart)}</b>
          </Value>
        </div>
      </div>
      <Push at={VALUE} by={ACTION}>
        <Push at={OPEN} by={CHANGE}>
          <Action at={PAYMENT} mark={<Tile><Icon name="check-circle" size={16} className="text-success" /></Tile>} who={provider} did={words.payment} time={formatTime(at.payment, lang)} />
          <Push at={PAYMENT} by={ACTION}>
            <Action last at={PURCHASE} mark={<Tile><Icon name="shopping-cart" size={16} className="text-primary" /></Tile>} who={app} did={words.purchase} time={formatTime(at.purchase, lang)} />
          </Push>
        </Push>
      </Push>
    </Frame>
  );
}

/** What waits `by` px higher until something lands on top of it. */
function Push({ at, by, children }: { at: number; by: number; children: ReactNode }) {
  return (
    <div style={{ ...delay(at), "--pay-by": `${by}px` } as CSSProperties} className="pay-push">
      {children}
    </div>
  );
}

/** Who did what, and at what time. The line under its mark reaches the next one. */
function Action({ at, mark, who, did, time, last }: { at: number; mark: ReactNode; who: string; did: string; time: string; last?: boolean }) {
  return (
    <div style={{ ...delay(at), height: last ? 32 : ACTION }} className="pay-arrive relative flex items-start gap-3">
      {!last && <Line className="top-[37px] bottom-[5px]" />}
      {mark}
      <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto]">
        <b className="truncate leading-[18px] font-medium">{who}</b>
        <small className="text-xs leading-[18px] text-muted-foreground tabular-nums">{time}</small>
        <small className="col-span-2 truncate text-xs leading-[14px] text-muted-foreground">{did}</small>
      </span>
    </div>
  );
}

function Tile({ children }: { children: ReactNode }) {
  return <span className="grid size-8 flex-none place-items-center rounded-lg bg-foreground/8">{children}</span>;
}

function Line({ className }: { className: string }) {
  return <span className={cn("absolute left-4 w-px -translate-x-1/2 bg-foreground/16", className)} />;
}

/** The amount before or after the change. On a phone the two go one over the other, each beside its name. */
function Value({ label, style, className, children }: { label: string; style?: CSSProperties; className: string; children: ReactNode }) {
  return (
    <span style={style} className={cn("flex min-w-0 flex-col items-start justify-center gap-0.5 px-3 whitespace-nowrap tabular-nums @max-[18rem]:flex-row @max-[18rem]:items-center @max-[18rem]:justify-between @max-[18rem]:text-[13px]", className)}>
      <small className="text-xs text-muted-foreground">{label}</small>
      {children}
    </span>
  );
}
