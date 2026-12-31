import type { Signup } from "../../domain/entity/signup.entity";
import type { IWaitlistMail } from "../../domain/i-repository/i-waitlist-mail";
import { linkExpiry } from "../../domain/usecase/confirm-signup.usecase";
import { confirmationEmail, noticeEmail, type Email } from "./emails";

const TIMEOUT_MS = 8000;
/** The inbox a person reaches when they answer one of these emails. */
const REPLY_TO = "hello@accentiostudios.com";

export interface MailgunSettings {
  apiKey: string;
  domain: string;
  /** Mailgun keeps each domain in one region, with its own address. */
  apiUrl: string;
  noticeTo: string;
}

/** The emails of the waitlist, through the HTTP API of Mailgun. */
export class WaitlistMailgun implements IWaitlistMail {
  constructor(
    private readonly settings: MailgunSettings,
    /** The address of the page that confirms, with the signup signed inside. */
    private readonly linkOf: (signup: Signup) => string,
  ) {}

  sendConfirmation(signup: Signup): Promise<void> {
    return this.send(signup.email, confirmationEmail(signup.lang, this.linkOf(signup), linkExpiry(signup).toISOString()));
  }

  sendNotice(signup: Signup, confirmedAt: string): Promise<void> {
    return this.send(this.settings.noticeTo, noticeEmail(signup, confirmedAt));
  }

  private async send(to: string, email: Email): Promise<void> {
    const { apiKey, domain, apiUrl } = this.settings;
    const body = new FormData();
    body.set("from", `Accentio Payments <waitlist@${domain}>`);
    body.set("to", to);
    body.set("subject", email.subject);
    body.set("text", email.text);
    body.set("html", email.html);
    body.set("h:Reply-To", REPLY_TO);
    body.set("o:tag", "payments-waitlist");
    // Without this Mailgun changes the link for one of its own, and the signed data would pass through it.
    body.set("o:tracking", "no");

    const response = await fetch(`${apiUrl}/v3/${domain}/messages`, {
      method: "POST",
      headers: { authorization: `Basic ${Buffer.from(`api:${apiKey}`).toString("base64")}` },
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    // Only the status: the message of Mailgun repeats the address of the person.
    if (!response.ok) throw new Error(`Mailgun answered ${response.status} to an email`);
  }
}
