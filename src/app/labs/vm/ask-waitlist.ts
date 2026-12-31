import type { WaitlistAnswer } from "../controllers/waitlist-answer";

/** Asks one of the two routes of the waitlist. With no connection, or an answer it cannot read, it is `unavailable`. */
export async function askWaitlist(path: "/api/payments/waitlist" | "/api/payments/waitlist/confirm", body: object): Promise<WaitlistAnswer["result"]> {
  try {
    const response = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    return ((await response.json()) as WaitlistAnswer).result ?? "unavailable";
  } catch (error) {
    console.warn("The waitlist did not answer", error);
    return "unavailable";
  }
}
