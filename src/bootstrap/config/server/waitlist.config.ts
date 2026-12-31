import "server-only";
import { SITE_URL } from "@/bootstrap/config/site";

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing the environment variable ${name} (docs/lista-de-espera.md)`);
  return value;
}

/** The address the links of the emails open: the preview itself on a Vercel preview, the site on the rest. */
function siteUrl(): string {
  const { SITE_URL: own, VERCEL_ENV, VERCEL_BRANCH_URL } = process.env;
  if (own) return own;
  return VERCEL_ENV === "preview" && VERCEL_BRANCH_URL ? `https://${VERCEL_BRANCH_URL}` : SITE_URL;
}

/** What the waitlist needs from the environment. It is read on each request, so a page never fails for it. */
export function waitlistConfig() {
  const signingKey = required("WAITLIST_SIGNING_KEY");
  if (signingKey.length < 32) throw new Error("WAITLIST_SIGNING_KEY needs 32 characters or more");
  return {
    siteUrl: siteUrl(),
    signingKey,
    hubspotToken: required("HUBSPOT_TOKEN"),
    mailgun: {
      apiKey: required("MAILGUN_API_KEY"),
      domain: required("MAILGUN_DOMAIN"),
      apiUrl: process.env.MAILGUN_API_URL?.trim() || "https://api.mailgun.net",
      noticeTo: required("WAITLIST_NOTICE_TO"),
    },
  };
}
