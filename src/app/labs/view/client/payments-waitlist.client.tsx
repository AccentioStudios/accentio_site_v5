"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button, buttonVariants } from "@accentiostudios/excelsior/react/button";
import { Checkbox } from "@accentiostudios/excelsior/react/checkbox";
import { cn } from "@accentiostudios/excelsior/react/cn";
import { Field } from "@accentiostudios/excelsior/react/field";
import { Icon } from "@accentiostudios/excelsior/react/icon";
import { Input } from "@accentiostudios/excelsior/react/input";
import type { Lang } from "@/bootstrap/i18n/locale";
import { cleanEmail, isEmail } from "@/feature/core/waitlist/domain/entity/email";
import { MAX_COMPANY } from "@/feature/core/waitlist/domain/entity/signup.entity";
import type { PaymentsWaitlist as WaitlistCopy } from "@/feature/core/labs/domain/entity/payments-page.entity";
import { askWaitlist } from "../../vm/ask-waitlist";

/**
 * The waitlist of Accentio Payments: an email, the company if the visitor wants, and the consent of
 * the LGPD, unchecked at the start. After it is sent, the form gives way to the request to confirm
 * from the inbox. If the email does not go out, the form says so and keeps what the visitor wrote
 * (ACC-247).
 */
export function PaymentsWaitlist({ copy, lang, privacy, contact }: { copy: WaitlistCopy; lang: Lang; privacy: string; contact: string }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [consent, setConsent] = useState(false);
  const [tried, setTried] = useState(false);
  const [phase, setPhase] = useState<"writing" | "sending" | "failed" | "sent">("writing");
  const emailRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLButtonElement>(null);

  const emailError = !email.trim() ? copy.email.required : isEmail(cleanEmail(email)) ? undefined : copy.email.invalid;
  const consentError = consent ? undefined : copy.consent.required;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (phase === "sending") return;
    setTried(true);
    if (emailError) return emailRef.current?.focus();
    if (consentError) return consentRef.current?.focus();
    setPhase("sending");
    const result = await askWaitlist("/api/payments/waitlist", { email, company, consent, lang });
    setPhase(result === "sent" ? "sent" : "failed");
  }

  if (phase === "sent") {
    return (
      <div role="status" className="flex flex-col items-start gap-4">
        <span className="grid size-11 place-items-center rounded-full bg-success/16 text-success">
          <Icon name="mail" size={20} />
        </span>
        <h3 className="font-headline text-[26px] leading-[1.25] font-bold max-rail:text-[20px]">{copy.sent.title}</h3>
        <p className="font-medium break-all">{email.trim()}</p>
        <p className="max-w-[46ch] text-site-body text-pretty text-muted-foreground">{copy.sent.text}</p>
        <Button
          variant="link"
          className="px-0"
          onClick={() => {
            setPhase("writing");
            setTried(false);
            setEmail("");
            requestAnimationFrame(() => emailRef.current?.focus());
          }}
        >
          {copy.sent.again}
        </Button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      <Field label={copy.email.label} error={tried ? emailError : undefined}>
        <Input
          ref={emailRef}
          type="email"
          size="lg"
          autoComplete="email"
          inputMode="email"
          placeholder={copy.email.placeholder}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </Field>
      <Field label={copy.company.label} hint={copy.company.hint}>
        <Input
          size="lg"
          autoComplete="organization"
          maxLength={MAX_COMPANY}
          placeholder={copy.company.placeholder}
          value={company}
          onChange={(event) => setCompany(event.target.value)}
        />
      </Field>
      <div className="flex flex-col gap-2">
        <Checkbox
          ref={consentRef}
          className="mt-px self-start"
          checked={consent}
          onCheckedChange={(checked) => setConsent(checked === true)}
          aria-invalid={tried && consentError ? true : undefined}
          aria-describedby={tried && consentError ? "waitlist-consent-error" : undefined}
        >
          <span className="text-site-label text-pretty">
            {copy.consent.pre}
            <a href={privacy} className="text-primary underline underline-offset-3 hover:no-underline">
              {copy.consent.link}
            </a>
            {copy.consent.post}
          </span>
        </Checkbox>
        {tried && consentError && (
          <p id="waitlist-consent-error" role="alert" className="text-site-label text-destructive">
            {consentError}
          </p>
        )}
      </div>
      {phase === "failed" && (
        <p role="alert" className="flex items-start gap-2 text-site-label text-pretty text-destructive">
          <Icon name="info-circle" size={16} className="mt-0.5 flex-none" />
          {copy.failed}
        </p>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-x-8 gap-y-3">
        <Button type="submit" size="cta-lg" shape="pill" loading={phase === "sending"}>
          {copy.submit}
        </Button>
        <span className="flex flex-wrap items-center gap-x-2 text-site-label text-muted-foreground">
          {copy.talk.text}
          <a href={contact} className={cn(buttonVariants({ variant: "link" }), "lab-touch h-auto px-0")}>
            {copy.talk.action}
          </a>
        </span>
      </div>
    </form>
  );
}
