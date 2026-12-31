import { makeWaitlist } from "@/bootstrap/di/waitlist.di";
import { DEFAULT_LANG, isLang } from "@/bootstrap/i18n/locale";
import { getPaymentsPage } from "./labs.controller";
import type { WaitlistAnswer } from "./waitlist-answer";

const STATUS = { sent: 200, confirmed: 200, already: 200, invalid_email: 400, no_consent: 400, invalid: 400, expired: 410, unavailable: 503 } satisfies Record<WaitlistAnswer["result"], number>;

const answer = (result: WaitlistAnswer["result"]) => Response.json({ result } satisfies WaitlistAnswer, { status: STATUS[result], headers: { "cache-control": "no-store" } });

const text = (value: unknown) => (typeof value === "string" ? value : "");

/** The body of a request. Anything that is not a JSON object is an empty form. */
async function read(request: Request): Promise<Record<string, unknown>> {
  try {
    const body: unknown = await request.json();
    return typeof body === "object" && body !== null ? { ...body } : {};
  } catch (error) {
    console.warn("waitlist: a request without JSON", error instanceof Error ? error.name : error);
    return {};
  }
}

/** `POST /api/payments/waitlist`: the form of the page of Accentio Payments. */
export async function joinWaitlist(request: Request): Promise<Response> {
  const { email, company, consent, lang: asked } = await read(request);
  const lang = isLang(asked) ? asked : DEFAULT_LANG;
  const { pre, link, post } = (await getPaymentsPage(lang)).waitlist.consent;
  try {
    // The text of the consent is the one of the site: what the browser says it showed does not count.
    return answer(await makeWaitlist().join.execute({ email: text(email), company: text(company), lang, consented: consent === true, consent: `${pre}${link}${post}` }));
  } catch (error) {
    console.error("waitlist: a signup did not go out", error);
    return answer("unavailable");
  }
}

/** `POST /api/payments/waitlist/confirm`: the page the link of the email opens. */
export async function confirmSignup(request: Request): Promise<Response> {
  const { token } = await read(request);
  try {
    return answer(await makeWaitlist().confirm.execute(text(token)));
  } catch (error) {
    console.error("waitlist: a signup was not confirmed", error);
    return answer("unavailable");
  }
}
