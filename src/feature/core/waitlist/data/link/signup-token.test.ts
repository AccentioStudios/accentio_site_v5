import { describe, expect, it } from "vitest";
import type { Signup } from "../../domain/entity/signup.entity";
import { readSignup, signSignup } from "./signup-token";

const KEY = "una-clave-de-prueba-de-mas-de-32-caracteres";
const signup: Signup = {
  email: "ana@empresa.com",
  company: "Peña & Hijos",
  lang: "pt",
  consent: "Aceito que a Accentio guarde o meu e-mail.",
  signedUpAt: "2026-12-30T12:00:00.000Z",
};

describe("the signed link of a signup", () => {
  it("gives back what the person sent", () => {
    expect(readSignup(signSignup(signup, KEY), KEY)).toEqual(signup);
  });

  it("does not work with any piece of data changed", () => {
    const [, signature] = signSignup(signup, KEY).split(".");
    for (const change of [{ email: "otro@empresa.com" }, { company: "Otra" }, { lang: "es" }, { signedUpAt: "2027-12-30T12:00:00.000Z" }]) {
      const data = Buffer.from(JSON.stringify({ ...signup, ...change })).toString("base64url");
      expect(readSignup(`${data}.${signature}`, KEY)).toBeNull();
    }
  });

  it("does not work when another key signed it", () => {
    expect(readSignup(signSignup(signup, "otra-clave-de-prueba-de-mas-de-32-caracteres"), KEY)).toBeNull();
  });

  it.each(["", ".", "abc", "abc.def", "abc.def.ghi"])("does not work when it is %j", (token) => {
    expect(readSignup(token, KEY)).toBeNull();
  });
});
