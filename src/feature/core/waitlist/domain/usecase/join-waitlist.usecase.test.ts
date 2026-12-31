import { beforeEach, describe, expect, it, vi } from "vitest";
import type { WaitlistContact } from "../entity/signup.entity";
import { JoinWaitlist } from "./join-waitlist.usecase";

const NOW = new Date("2026-12-30T12:00:00.000Z");
const CONSENT = "Acepto que Accentio guarde mi correo.";
const form = { email: "ana@empresa.com", company: " Empresa X ", lang: "es" as const, consented: true, consent: CONSENT };

const contacts = { find: vi.fn(async (): Promise<WaitlistContact | null> => null), save: vi.fn() };
const mail = { sendConfirmation: vi.fn(), sendNotice: vi.fn() };
const join = new JoinWaitlist(contacts, mail, () => NOW);

beforeEach(() => vi.clearAllMocks());

describe("joining the waitlist", () => {
  it("sends the confirmation and saves nothing", async () => {
    expect(await join.execute(form)).toBe("sent");
    expect(mail.sendConfirmation).toHaveBeenCalledExactlyOnceWith({ email: "ana@empresa.com", company: "Empresa X", lang: "es", consent: CONSENT, signedUpAt: NOW.toISOString() });
    expect(contacts.save).not.toHaveBeenCalled();
  });

  it("sends no email to a bad address", async () => {
    expect(await join.execute({ ...form, email: "ana@empresa" })).toBe("invalid_email");
    expect(mail.sendConfirmation).not.toHaveBeenCalled();
  });

  it("sends no email without the consent", async () => {
    expect(await join.execute({ ...form, consented: false })).toBe("no_consent");
    expect(mail.sendConfirmation).not.toHaveBeenCalled();
  });

  it("sends another confirmation to who has not confirmed, even if HubSpot already knows them", async () => {
    contacts.find.mockResolvedValue({ id: "1", company: "", confirmed: false });
    await join.execute(form);
    expect(await join.execute(form)).toBe("sent");
    expect(mail.sendConfirmation).toHaveBeenCalledTimes(2);
  });

  it("answers the same to who already confirmed, and sends nothing", async () => {
    contacts.find.mockResolvedValue({ id: "1", company: "", confirmed: true });
    expect(await join.execute({ ...form, email: "Ana@Empresa.com" })).toBe("sent");
    expect(contacts.find).toHaveBeenCalledWith("ana@empresa.com");
    expect(mail.sendConfirmation).not.toHaveBeenCalled();
  });
});
