import { waitlistConfig } from "@/bootstrap/config/server/waitlist.config";
import { readSignup, signSignup } from "@/feature/core/waitlist/data/link/signup-token";
import { WaitlistMailgun } from "@/feature/core/waitlist/data/mail/waitlist.mailgun";
import { WaitlistHubSpot } from "@/feature/core/waitlist/data/repository/waitlist.hubspot";
import { ConfirmSignup } from "@/feature/core/waitlist/domain/usecase/confirm-signup.usecase";
import { JoinWaitlist } from "@/feature/core/waitlist/domain/usecase/join-waitlist.usecase";

/** Manual DI factory of the waitlist of Accentio Payments. */
export function makeWaitlist() {
  const { siteUrl, signingKey, hubspotToken, mailgun } = waitlistConfig();
  const contacts = new WaitlistHubSpot(hubspotToken);
  // The data goes after the #: a browser never sends that part, so it stays out of every server log.
  const mail = new WaitlistMailgun(mailgun, (signup) => `${siteUrl}/${signup.lang}/labs/payments/confirm#${signSignup(signup, signingKey)}`);
  return {
    join: new JoinWaitlist(contacts, mail),
    confirm: new ConfirmSignup(contacts, mail, (token) => readSignup(token, signingKey)),
  };
}
