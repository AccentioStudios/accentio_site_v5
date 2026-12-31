"use client";

import type { ReactNode } from "react";
import { buttonVariants } from "@accentiostudios/excelsior/react/button";
import { cn } from "@accentiostudios/excelsior/react/cn";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@accentiostudios/excelsior/react/dialog";
import { Icon } from "@accentiostudios/excelsior/react/icon";
import { useGoAfterClose } from "../../vm/use-go-after-close.vm";
import { WHITE_PILL } from "../white-pill";
import { LabCueLoop } from "./lab-cue-loop.client";

/**
 * The window of a part of Accentio Payments: what it does, what it lets you do and its drawings. The
 * arrow in the corner of the card opens it, and so does the rest of the card, which its button covers
 * (`pay-open` of payments.css). `join` closes the window and takes the visitor to the waitlist.
 * `children` are the drawings, from the server.
 */
export function PaymentsPartDialog({ label, close, title, tone, lead, points, join, talk, children }: { label: string; close: string; title: ReactNode; tone: string; lead: string; points: string[]; join: string; talk: { href: string; label: string }; children: ReactNode }) {
  const { go, finalFocus, onSettled } = useGoAfterClose("waitlist");
  return (
    <Dialog onOpenChangeComplete={onSettled}>
      <DialogTrigger aria-label={label} className="pay-open outline-hidden">
        <Icon name="arrow-right" size={20} className="pay-open-arrow" />
      </DialogTrigger>
      <DialogContent
        size="2xl"
        closeLabel={close}
        finalFocus={finalFocus}
        className="payments-page pay-dialog"
        title={
          <span data-tone={tone} className="block max-w-[24ch] font-headline text-[clamp(26px,3vw,38px)] leading-[1.15] font-medium tracking-[-0.02em] text-balance max-rail:text-[21px]">
            {title}
          </span>
        }
      >
        <div data-tone={tone}>
          <LabCueLoop scope=".pay-dialog" />
          <div className="grid gap-x-16 gap-y-6 rail:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div className="flex flex-col items-start gap-6">
              <p className="max-w-[56ch] text-[17px] leading-[1.6] text-pretty text-(--pay-muted) max-rail:text-[15px]">{lead}</p>
              <div className="flex flex-wrap gap-3 max-rail:w-full max-rail:*:w-full">
                <DialogClose onClick={go} className={cn(buttonVariants({ shape: "pill" }), WHITE_PILL, "h-11 px-5")}>
                  {join}
                </DialogClose>
                <a href={talk.href} className={cn(buttonVariants({ variant: "outline", shape: "pill" }), "h-11 px-5")}>
                  {talk.label}
                </a>
              </div>
            </div>
            <ul className="flex flex-col gap-3 text-[16px] leading-[1.5] max-rail:text-[14px]">
              {points.map((point) => (
                <li key={point} className="flex gap-3">
                  <Icon name="check" size={18} className="pay-tone mt-[3px] flex-none max-rail:mt-px" />
                  <span className="text-pretty">{point}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="pay-panes">{children}</div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
