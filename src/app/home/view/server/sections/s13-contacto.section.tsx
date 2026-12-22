import { ContactForm } from "../../client/contact-form.client";
import { SlideLink } from "../../client/slide-link.client";
import { AccentHeadline } from "../components/accent-headline";
import type { FooterColumn, ContactInfo, HomeCopy } from "@/feature/core/home/domain/entity/home.entity";

/** S13 · Contacto · footer — the landing, where the visitor's project begins. */
export function S13Contacto({
  budgetOptions,
  footerColumns,
  contact,
  copyright,
  copy,
  privacyHref,
}: {
  budgetOptions: string[];
  footerColumns: FooterColumn[];
  contact: ContactInfo;
  copyright: string;
  copy: HomeCopy["contact"];
  /** Locale-aware privacy URL (e.g. /es/company/privacy). */
  privacyHref: string;
}) {
  return (
    <section data-slide className="sb-slide sb-landing sb-veil">
      <AccentHeadline headline={copy.headline} />
      <ContactForm email={contact.email} budgetOptions={budgetOptions} copy={copy} />
      <div className="sb-footer">
        <div className="sb-footer-columns">
          {footerColumns.map((col) => (
            <div key={col.title} className="sb-footer-column">
              <div className="sb-small">{col.title}</div>
              <div className="sb-footer-links">
                {col.links.map((l) =>
                  l.href ? (
                    <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="sb-footer-link">
                      {l.label}
                    </a>
                  ) : (
                    <SlideLink key={l.label} target={l.target ?? 0} className="sb-footer-link">
                      {l.label}
                    </SlideLink>
                  ),
                )}
              </div>
            </div>
          ))}
          <div className="sb-footer-column sb-footer-contact">
            <div className="sb-small">{copy.contactLabel}</div>
            <a href={`mailto:${contact.email}`} className="sb-footer-email">{contact.email}</a>
            <p className="sb-small">{contact.note}</p>
          </div>
        </div>
        <div className="sb-footer-bottom">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/accentio_studios_blue.svg" alt="Accentio Studios" style={{ height: 22, width: "auto" }} />
          <div className="sb-footer-legal">
            <a href={privacyHref} className="sb-footer-link">{copy.privacy}</a>
            <span className="sb-small">{copyright}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
