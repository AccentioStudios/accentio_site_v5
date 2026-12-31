import type { Lang } from "@/bootstrap/i18n/locale";

/**
 * What a person signs up with. It travels signed in the link of the confirmation email, and nothing
 * saves it until the person confirms.
 */
export interface Signup {
  email: string;
  /** Empty when the person left it out. */
  company: string;
  lang: Lang;
  /** The consent the person accepted, word by word. */
  consent: string;
  /** The day of the signup, which is also the day of the consent. ISO 8601. */
  signedUpAt: string;
}

/** The longest company name the form takes. */
export const MAX_COMPANY = 120;

/** A contact that is already in HubSpot. */
export interface WaitlistContact {
  id: string;
  company: string;
  confirmed: boolean;
}
