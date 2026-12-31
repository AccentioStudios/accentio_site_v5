import type { Signup, WaitlistContact } from "../entity/signup.entity";

/** Where the contacts of the waitlist live. */
export interface IWaitlistRepository {
  find(email: string): Promise<WaitlistContact | null>;
  /** Writes the signup on that contact, or on a new one when `contactId` is null. */
  save(contactId: string | null, signup: Signup, confirmedAt: string): Promise<void>;
}
