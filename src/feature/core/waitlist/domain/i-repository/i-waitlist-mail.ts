import type { Signup } from "../entity/signup.entity";

/** The two emails of the waitlist. */
export interface IWaitlistMail {
  /** To the person, with the link that confirms. */
  sendConfirmation(signup: Signup): Promise<void>;
  /** To Accentio, when someone confirms. */
  sendNotice(signup: Signup, confirmedAt: string): Promise<void>;
}
