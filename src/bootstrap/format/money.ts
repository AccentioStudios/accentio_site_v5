/**
 * The one way the site writes an amount. The currency decides the separators, never the language of
 * the page: USD reads `1,200.00 USD` and BRL reads `1.200,00 BRL` on the Spanish, English and
 * Portuguese pages alike.
 */
export type Currency = "USD" | "BRL";

/** The locale whose separators each currency uses. */
const SEPARATORS: Record<Currency, string> = { USD: "en-US", BRL: "pt-BR" };

/** An amount in the minor unit (cents), with two decimals and its grouping: `120000` USD is `1,200.00`. */
export function formatAmount(amountMinor: number, currency: Currency): string {
  return new Intl.NumberFormat(SEPARATORS[currency], { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amountMinor / 100);
}

/** The amount followed by its currency code: `1,200.00 USD`. */
export function formatMoney(amountMinor: number, currency: Currency): string {
  return `${formatAmount(amountMinor, currency)} ${currency}`;
}
