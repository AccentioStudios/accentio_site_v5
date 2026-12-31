import type { Lang } from "@/bootstrap/i18n/locale";
import { cleanEmail, isEmail } from "../entity/email";
import { MAX_COMPANY } from "../entity/signup.entity";
import type { IWaitlistMail } from "../i-repository/i-waitlist-mail";
import type { IWaitlistRepository } from "../i-repository/i-waitlist.repository";

export interface JoinForm {
  email: string;
  company: string;
  lang: Lang;
  consented: boolean;
  /** The text next to the checkbox. */
  consent: string;
}

export type JoinResult = "sent" | "invalid_email" | "no_consent";

/**
 * Sends the email that confirms a signup. Nothing is saved here: the data travels signed in the link.
 * Who already confirmed gets the same answer and no email, so the form never tells who is on the list.
 */
export class JoinWaitlist {
  constructor(
    private readonly contacts: IWaitlistRepository,
    private readonly mail: IWaitlistMail,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(form: JoinForm): Promise<JoinResult> {
    const email = cleanEmail(form.email);
    if (!isEmail(email)) return "invalid_email";
    if (!form.consented) return "no_consent";

    const contact = await this.contacts.find(email);
    if (!contact?.confirmed) {
      await this.mail.sendConfirmation({
        email,
        company: form.company.trim().slice(0, MAX_COMPANY),
        lang: form.lang,
        consent: form.consent,
        signedUpAt: this.now().toISOString(),
      });
    }
    return "sent";
  }
}
