import type { Signup, WaitlistContact } from "../../domain/entity/signup.entity";
import type { IWaitlistRepository } from "../../domain/i-repository/i-waitlist.repository";

/** The contacts of HubSpot, in the version of September 2026 (developers.hubspot.com, "Contacts"). */
const CONTACTS = "https://api.hubapi.com/crm/objects/2026-09/contacts";
const TIMEOUT_MS = 8000;

/** What HubSpot sends back about a contact. An empty property comes as null. */
interface HubSpotContact {
  id: string;
  properties: { company?: string | null; payments_waitlist_confirmed_at?: string | null };
}

/**
 * The waitlist as contacts of HubSpot. The `payments_waitlist_*` properties are ours, and the account
 * needs them before the first signup (docs/lista-de-espera.md).
 */
export class WaitlistHubSpot implements IWaitlistRepository {
  constructor(private readonly token: string) {}

  async find(email: string): Promise<WaitlistContact | null> {
    const query = new URLSearchParams({ idProperty: "email", properties: "company,payments_waitlist_confirmed_at" });
    const response = await this.request("GET", `/${encodeURIComponent(email)}?${query}`);
    if (response.status === 404) return null;
    if (!response.ok) throw await failure("find", response);
    const { id, properties } = (await response.json()) as HubSpotContact;
    return { id, company: properties.company ?? "", confirmed: Boolean(properties.payments_waitlist_confirmed_at) };
  }

  async save(contactId: string | null, signup: Signup, confirmedAt: string): Promise<void> {
    const properties = {
      company: signup.company,
      payments_waitlist_language: signup.lang,
      payments_waitlist_signed_up_at: signup.signedUpAt,
      payments_waitlist_confirmed_at: confirmedAt,
      payments_waitlist_consent_at: signup.signedUpAt,
      payments_waitlist_consent_text: signup.consent,
    };
    const response = contactId ? await this.request("PATCH", `/${contactId}`, { properties }) : await this.request("POST", "", { properties: { email: signup.email, ...properties } });
    if (!response.ok) throw await failure("save", response);
  }

  private request(method: string, path: string, body?: unknown): Promise<Response> {
    return fetch(`${CONTACTS}${path}`, {
      method,
      headers: { authorization: `Bearer ${this.token}`, "content-type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  }
}

/** Only the kind of error goes to the log: the message of HubSpot can repeat the email of the person. */
async function failure(action: string, response: Response): Promise<Error> {
  const { category = "no category" } = (await response.json().catch(() => ({}))) as { category?: string };
  return new Error(`HubSpot answered ${response.status} (${category}) to ${action} a contact`);
}
