import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Signup, WaitlistContact } from "../entity/signup.entity";
import { ConfirmSignup } from "./confirm-signup.usecase";

const signup: Signup = { email: "ana@empresa.com", company: "Empresa X", lang: "pt", consent: "Aceito.", signedUpAt: "2026-12-30T12:00:00.000Z" };
const SAME_DAY = "2026-12-30T15:00:00.000Z";

const contacts = { find: vi.fn(async (): Promise<WaitlistContact | null> => null), save: vi.fn() };
const mail = { sendConfirmation: vi.fn(), sendNotice: vi.fn() };
const confirmAt = (now: string, read: Signup | null = signup) => new ConfirmSignup(contacts, mail, () => read, () => new Date(now)).execute("token");

beforeEach(() => {
  vi.resetAllMocks();
  contacts.find.mockResolvedValue(null);
});

describe("confirming a signup", () => {
  it("saves the contact and tells Accentio", async () => {
    expect(await confirmAt(SAME_DAY)).toBe("confirmed");
    expect(contacts.save).toHaveBeenCalledExactlyOnceWith(null, signup, SAME_DAY);
    expect(mail.sendNotice).toHaveBeenCalledExactlyOnceWith(signup, SAME_DAY);
  });

  it("changes nothing the second time", async () => {
    contacts.find.mockResolvedValue({ id: "7", company: "Empresa X", confirmed: true });
    expect(await confirmAt(SAME_DAY)).toBe("already");
    expect(contacts.save).not.toHaveBeenCalled();
    expect(mail.sendNotice).not.toHaveBeenCalled();
  });

  it("updates a contact HubSpot already had, and keeps its company", async () => {
    contacts.find.mockResolvedValue({ id: "7", company: "La de antes", confirmed: false });
    expect(await confirmAt(SAME_DAY)).toBe("confirmed");
    expect(contacts.save).toHaveBeenCalledExactlyOnceWith("7", { ...signup, company: "La de antes" }, SAME_DAY);
  });

  it("gives its company to a contact that had none", async () => {
    contacts.find.mockResolvedValue({ id: "7", company: "", confirmed: false });
    await confirmAt(SAME_DAY);
    expect(contacts.save).toHaveBeenCalledWith("7", signup, SAME_DAY);
  });

  it("works until the end of the seventh day", async () => {
    expect(await confirmAt("2027-01-06T11:59:59.000Z")).toBe("confirmed");
  });

  it.each(["2027-01-06T12:00:00.000Z", "2027-01-07T12:00:00.000Z"])("does not work at %s, after seven days", async (now) => {
    expect(await confirmAt(now)).toBe("expired");
    expect(contacts.save).not.toHaveBeenCalled();
    expect(mail.sendNotice).not.toHaveBeenCalled();
  });

  it("saves nothing from a link someone changed", async () => {
    expect(await confirmAt(SAME_DAY, null)).toBe("invalid");
    expect(contacts.find).not.toHaveBeenCalled();
    expect(contacts.save).not.toHaveBeenCalled();
  });

  it("sends no notice when HubSpot did not save", async () => {
    contacts.save.mockRejectedValue(new Error("HubSpot answered 503"));
    await expect(confirmAt(SAME_DAY)).rejects.toThrow();
    expect(mail.sendNotice).not.toHaveBeenCalled();
  });

  it("is on the list even if the notice does not go out", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mail.sendNotice.mockRejectedValue(new Error("Mailgun answered 500"));
    expect(await confirmAt(SAME_DAY)).toBe("confirmed");
  });
});
