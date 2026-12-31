import { afterEach, describe, expect, it, vi } from "vitest";
import type { Signup } from "../../domain/entity/signup.entity";
import { WaitlistHubSpot } from "./waitlist.hubspot";

const signup: Signup = { email: "ana@empresa.com", company: "Empresa X", lang: "es", consent: "Acepto.", signedUpAt: "2026-12-30T12:00:00.000Z" };
const CONFIRMED = "2026-12-30T15:00:00.000Z";
const hubspot = new WaitlistHubSpot("token");

function answer(status: number, body: unknown = {}) {
  const fetch = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(async () => Response.json(body, { status }));
  vi.stubGlobal("fetch", fetch);
  return fetch;
}
afterEach(() => vi.unstubAllGlobals());

describe("the waitlist in HubSpot", () => {
  it("knows who is not there", async () => {
    answer(404);
    expect(await hubspot.find("ana@empresa.com")).toBeNull();
  });

  it("tells who confirmed from who was only a contact", async () => {
    answer(200, { id: "7", properties: { company: "Empresa X", payments_waitlist_confirmed_at: CONFIRMED } });
    expect(await hubspot.find("ana@empresa.com")).toEqual({ id: "7", company: "Empresa X", confirmed: true });
    answer(200, { id: "8", properties: { company: null, payments_waitlist_confirmed_at: null } });
    expect(await hubspot.find("ana@empresa.com")).toEqual({ id: "8", company: "", confirmed: false });
  });

  it("does not take a failure for someone who is not there", async () => {
    answer(503);
    await expect(hubspot.find("ana@empresa.com")).rejects.toThrow("503");
  });

  it("creates a new contact, and updates the one that exists", async () => {
    const fetch = answer(200);
    await hubspot.save(null, signup, CONFIRMED);
    await hubspot.save("7", signup, CONFIRMED);
    const calls = fetch.mock.calls.map(([url, init]) => [init?.method, new URL(url).pathname.split("/contacts")[1]]);
    expect(calls).toEqual([["POST", ""], ["PATCH", "/7"]]);
  });

  it("writes the email of a new contact, and leaves alone the one HubSpot has", async () => {
    const fetch = answer(200);
    await hubspot.save(null, signup, CONFIRMED);
    await hubspot.save("7", signup, CONFIRMED);
    const emails = fetch.mock.calls.map(([, init]) => JSON.parse(String(init?.body)).properties.email);
    expect(emails).toEqual(["ana@empresa.com", undefined]);
  });

  it("does not take a rejected write for a saved one", async () => {
    answer(400);
    await expect(hubspot.save(null, signup, CONFIRMED)).rejects.toThrow("400");
  });
});
