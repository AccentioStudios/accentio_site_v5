import { describe, expect, it } from "vitest";
import { cleanEmail, isEmail } from "./email";

describe("the email of a signup", () => {
  it.each(["ana@empresa.com", "ana.perez+pagos@sub.empresa.com.br", "o'brien@empresa.ie"])("accepts %s", (email) => {
    expect(isEmail(email)).toBe(true);
  });

  // The last ones would reach a second inbox, or write a header, if they got to Mailgun.
  it.each(["", "ana", "ana@empresa", "@empresa.com", "ana perez@empresa.com", "ana@empresa.com,otra", "a,ana@empresa.com", "Ana <ana@empresa.com>", "ana@empresa.com\nbcc:x@y.com", `${"a".repeat(250)}@empresa.com`])(
    "rejects %j",
    (email) => {
      expect(isEmail(email)).toBe(false);
    },
  );

  it("is the same person with other capitals or a space around", () => {
    expect(cleanEmail(" Ana@Empresa.com ")).toBe("ana@empresa.com");
  });
});
