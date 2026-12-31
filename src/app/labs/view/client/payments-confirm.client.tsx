"use client";

import { Button, buttonVariants } from "@accentiostudios/excelsior/react/button";
import { cn } from "@accentiostudios/excelsior/react/cn";
import { Icon, type IconName } from "@accentiostudios/excelsior/react/icon";
import type { Lang } from "@/bootstrap/i18n/locale";
import type { PaymentsConfirm as ConfirmCopy } from "@/feature/core/labs/domain/entity/payments-page.entity";
import { useWaitlistConfirm, type ConfirmPhase } from "../../vm/use-waitlist-confirm.vm";

const LOOK: Record<ConfirmPhase, { icon: IconName; tile: string }> = {
  working: { icon: "mail", tile: "bg-white/12 text-foreground" },
  confirmed: { icon: "check", tile: "bg-success/16 text-success" },
  already: { icon: "check", tile: "bg-success/16 text-success" },
  expired: { icon: "clock", tile: "bg-white/12 text-foreground" },
  invalid: { icon: "link-broken", tile: "bg-white/12 text-foreground" },
  unavailable: { icon: "info-circle", tile: "bg-destructive/16 text-destructive" },
};

/** The answer to the link of the email, and what to do next (ACC-247). */
export function PaymentsConfirm({ copy, lang, pill }: { copy: ConfirmCopy; lang: Lang; pill: string }) {
  const { phase, retry } = useWaitlistConfirm();
  const { icon, tile } = LOOK[phase];
  const page = `/${lang}/labs/payments`;
  const action = cn(buttonVariants({ size: "cta-lg", shape: "pill" }), pill);

  return (
    <div className="flex flex-col items-center text-center">
      <span aria-hidden="true" className={cn("grid size-14 place-items-center rounded-full", tile, phase === "working" && "motion-safe:animate-pulse")}>
        <Icon name={icon} size={24} />
      </span>
      {/* one region for every answer, so a screen reader hears the change */}
      <div role="status">
        <h1 className="mt-6 font-headline text-[clamp(28px,3vw,40px)] max-rail:text-[24px] leading-[1.15] font-semibold tracking-[-0.025em] text-balance">{copy[phase].title}</h1>
        <p className="mx-auto mt-4 max-w-[44ch] text-[17px] leading-[1.6] text-balance text-(--pay-muted) max-rail:text-[15px]">{copy[phase].text}</p>
      </div>
      {phase === "working" && (
        <noscript>
          <p className="mt-4 text-[17px] leading-[1.6] max-rail:text-[15px]">{copy.noScript}</p>
        </noscript>
      )}
      <div className="mt-8 flex min-h-12 flex-wrap items-center justify-center gap-x-6 gap-y-3">
        {(phase === "confirmed" || phase === "already") && (
          <>
            <a href={page} className={action}>
              {copy.back}
            </a>
            <a href={`/${lang}#labs`} className="inline-flex min-h-11 items-center gap-1.5 rounded-sm font-medium underline-offset-4 outline-hidden hover:underline focus-visible:ring-3 focus-visible:ring-ring">
              {copy.labs}
              <Icon name="arrow-right" size={16} />
            </a>
          </>
        )}
        {(phase === "expired" || phase === "invalid") && (
          <a href={`${page}#waitlist`} className={action}>
            {copy.join}
          </a>
        )}
        {phase === "unavailable" && (
          <Button size="cta-lg" shape="pill" className={pill} onClick={retry}>
            {copy.retry}
          </Button>
        )}
      </div>
    </div>
  );
}
