import { formatDay } from "@/bootstrap/format/dates";
import { fill } from "@/bootstrap/format/template";
import { LANG_NAMES, LANG_TAGS, type Lang } from "@/bootstrap/i18n/locale";
import type { Signup } from "../../domain/entity/signup.entity";

export interface Email {
  subject: string;
  html: string;
  text: string;
}

const CONFIRMATION: Record<Lang, { subject: string; heading: string; body: string; button: string; fallback: string; expires: string; footer: string }> = {
  es: {
    subject: "Confirma tu lugar en la lista de Accentio Payments",
    heading: "Confirma tu correo",
    body: "Pediste anotarte en la lista de espera de Accentio Payments. Confirma tu correo y te escribimos cuando llegue tu turno.",
    button: "Confirmar",
    fallback: "Si el botón no funciona, copia este enlace en tu navegador:",
    expires: "El enlace vence el {day}.",
    footer: "¿No fuiste tú? Ignora este correo: sin tu confirmación no guardamos nada.",
  },
  en: {
    subject: "Confirm your place on the Accentio Payments waitlist",
    heading: "Confirm your email",
    body: "You asked to join the Accentio Payments waitlist. Confirm your email and we will write when your turn comes.",
    button: "Confirm",
    fallback: "If the button does not work, copy this link into your browser:",
    expires: "The link expires on {day}.",
    footer: "Not you? Ignore this email: we keep nothing until you confirm.",
  },
  pt: {
    subject: "Confirme o seu lugar na lista do Accentio Payments",
    heading: "Confirme o seu e-mail",
    body: "Você pediu para entrar na lista de espera do Accentio Payments. Confirme o seu e-mail e escrevemos quando chegar a sua vez.",
    button: "Confirmar",
    fallback: "Se o botão não funcionar, copie este link no navegador:",
    expires: "O link vence em {day}.",
    footer: "Não foi você? Ignore este e-mail: sem a sua confirmação não guardamos nada.",
  },
};

/**
 * The email that confirms a signup. It never repeats the company or any other text of the form: anyone
 * can write any address there, and Accentio would be sending those words to a stranger.
 */
export function confirmationEmail(lang: Lang, link: string, expiresAt: string): Email {
  const copy = CONFIRMATION[lang];
  const expires = fill(copy.expires, { day: formatDay(expiresAt, lang) });
  return {
    subject: copy.subject,
    text: `${copy.body}\n\n${copy.button}: ${link}\n\n${expires}\n\n${copy.footer}\n\nAccentio Studios`,
    html: page(lang, copy.heading, [
      paragraph(copy.body),
      `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0"><tr><td bgcolor="${LINK}" style="border-radius:999px"><a href="${link}" style="display:inline-block;padding:14px 28px;font:600 16px/20px ${FONT};color:#FFFFFF;text-decoration:none">${copy.button}</a></td></tr></table>`,
      `<p style="margin:0 0 24px;font:400 13px/20px ${FONT};color:${GRAY}">${copy.fallback}<br><span style="color:${LINK};word-break:break-all">${link}</span></p>`,
      paragraph(expires),
      footer(copy.footer),
    ]),
  };
}

/** The notice to Accentio, in Spanish. */
export function noticeEmail(signup: Signup, confirmedAt: string): Email {
  const rows: [string, string][] = [
    ["Correo", signup.email],
    ["Empresa", signup.company || "No la escribió"],
    ["Idioma", LANG_NAMES[signup.lang]],
    ["Se anotó", formatDay(signup.signedUpAt, "es")],
    ["Confirmó", formatDay(confirmedAt, "es")],
  ];
  const cell = (color: string) => `style="padding:8px 24px 8px 0;border-bottom:1px solid ${BORDER};font:400 15px/22px ${FONT};color:${color}"`;
  return {
    subject: "Nueva inscripción en la lista de Accentio Payments",
    text: rows.map(([name, value]) => `${name}: ${value}`).join("\n"),
    html: page("es", "Nueva inscripción en la lista de espera", [
      `<table role="presentation" cellpadding="0" cellspacing="0" border="0">${rows.map(([name, value]) => `<tr><td ${cell(GRAY)}>${name}</td><td ${cell(INK)}>${escapeHtml(value)}</td></tr>`).join("")}</table>`,
    ]),
  };
}

/* The look of the emails of Accentio Payments: a light sheet with its styles inline and nothing from
   outside, because many clients drop a stylesheet and block remote images. */
const INK = "#16141F";
const GRAY = "#5B5868";
const BORDER = "#E6E4EC";
const LINK = "#2B2F9E";
const FONT = "-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

const paragraph = (text: string) => `<p style="margin:0 0 16px;font:400 16px/26px ${FONT};color:${INK}">${text}</p>`;
const footer = (text: string) => `<p style="margin:24px 0 0;padding-top:16px;border-top:1px solid ${BORDER};font:400 13px/20px ${FONT};color:${GRAY}">${text}<br>Accentio Studios</p>`;

function page(lang: Lang, heading: string, body: string[]): string {
  return [
    `<!doctype html><html lang="${LANG_TAGS[lang]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">`,
    `<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${heading}</title></head>`,
    `<body style="margin:0;background:#FFFFFF"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:40px 24px">`,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px"><tr><td align="left">`,
    `<p style="margin:0 0 32px;font:700 16px/24px ${FONT};color:${LINK}">Accentio Payments</p>`,
    `<h1 style="margin:0 0 16px;font:700 26px/34px ${FONT};color:${INK}">${heading}</h1>`,
    ...body,
    `</td></tr></table></td></tr></table></body></html>`,
  ].join("");
}

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (sign) => `&#${sign.charCodeAt(0)};`);
