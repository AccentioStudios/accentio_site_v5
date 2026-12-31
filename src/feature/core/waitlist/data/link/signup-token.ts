import { createHmac, timingSafeEqual } from "node:crypto";
import type { Signup } from "../../domain/entity/signup.entity";

const hmac = (data: string, key: string) => createHmac("sha256", key).update(data).digest();

/** The signup in a piece of text that fits in a link: its data, a dot and its signature (HMAC-SHA256). */
export function signSignup(signup: Signup, key: string): string {
  const data = Buffer.from(JSON.stringify(signup)).toString("base64url");
  return `${data}.${hmac(data, key).toString("base64url")}`;
}

/** The signup of a link, or null when its signature is not the one of its data. */
export function readSignup(token: string, key: string): Signup | null {
  const [data, signature, ...rest] = token.split(".");
  if (!data || !signature || rest.length > 0) return null;
  const given = Buffer.from(signature, "base64url");
  const expected = hmac(data, key);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  return JSON.parse(Buffer.from(data, "base64url").toString()) as Signup;
}
