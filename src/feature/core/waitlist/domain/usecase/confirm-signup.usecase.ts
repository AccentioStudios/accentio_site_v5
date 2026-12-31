import type { Signup } from "../entity/signup.entity";
import type { IWaitlistMail } from "../i-repository/i-waitlist-mail";
import type { IWaitlistRepository } from "../i-repository/i-waitlist.repository";

export type ConfirmResult = "confirmed" | "already" | "expired" | "invalid";

/** How long the link of the email works. */
const LINK_MS = 7 * 24 * 60 * 60 * 1000;

/** The moment the link of a signup stops working. */
export const linkExpiry = (signup: Signup): Date => new Date(Date.parse(signup.signedUpAt) + LINK_MS);

/** Puts on the waitlist the signup of a link, and tells Accentio. */
export class ConfirmSignup {
  constructor(
    private readonly contacts: IWaitlistRepository,
    private readonly mail: IWaitlistMail,
    /** Opens a link. Null when someone changed it. */
    private readonly read: (token: string) => Signup | null,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(token: string): Promise<ConfirmResult> {
    const signup = this.read(token);
    if (!signup) return "invalid";
    const now = this.now();
    if (now >= linkExpiry(signup)) return "expired";

    const contact = await this.contacts.find(signup.email);
    if (contact?.confirmed) return "already";

    // Someone at Accentio may have written the company by hand, so the one in HubSpot wins.
    const entry = { ...signup, company: contact?.company || signup.company };
    const confirmedAt = now.toISOString();
    await this.contacts.save(contact?.id ?? null, entry, confirmedAt);

    try {
      await this.mail.sendNotice(entry, confirmedAt);
    } catch (error) {
      // The person is already on the list. A second try of theirs would not send the notice either.
      console.error("waitlist: the notice of a confirmed signup did not go out", error);
    }
    return "confirmed";
  }
}
