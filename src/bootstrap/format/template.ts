/**
 * Fills a text of the content with its values: `fill("Invoice {number} to pay", { number: "ACC-2026-0142" })`
 * gives "Invoice ACC-2026-0142 to pay". The words around a value change with the language, so the
 * content keeps the whole sentence and the view only puts the values in. A name with no value stays
 * as it is written, so a missing value shows up on the page instead of leaving a hole.
 */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in values ? String(values[name]) : whole));
}
