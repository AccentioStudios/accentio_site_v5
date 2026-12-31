import type { ConfirmResult } from "@/feature/core/waitlist/domain/usecase/confirm-signup.usecase";
import type { JoinResult } from "@/feature/core/waitlist/domain/usecase/join-waitlist.usecase";

/** What the two routes of the waitlist answer. `unavailable`: HubSpot or Mailgun failed, and it is worth a retry. */
export interface WaitlistAnswer {
  result: JoinResult | ConfirmResult | "unavailable";
}
