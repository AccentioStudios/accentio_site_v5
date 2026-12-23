import { ContactForm } from "../../client/contact-form.client";
import { SlideLink } from "../../client/slide-link.client";
import { AccentHeadline } from "../components/accent-headline";
import { ProfileIcon } from "../components/profile-icon";
import type { ContactInfo, ContactTopic, FooterLink, HomeCopy, Profile } from "@/feature/core/home/domain/entity/home.entity";

/** S13 · Contacto · footer — the landing, where the visitor is. */
export function S13Contacto({
  topics,
  products,
  links,
  social,
  contact,
  copyright,
  copy,
  privacyHref,
}: {
  topics: ContactTopic[];
  /** Names of our products. */
  products: string[];
  links: FooterLink[];
  social: Profile[];
  contact: ContactInfo;
  copyright: string;
  copy: HomeCopy["contact"];
  /** Locale-aware privacy URL (e.g. /es/company/privacy). */
  privacyHref: string;
}) {
  return (
    <section id="contact" data-slide className="sb-slide sb-landing">
      <AccentHeadline headline={copy.headline} />
      <ContactForm email={contact.email} topics={topics} products={products} copy={copy} />
      <div className="sb-footer">
        <div className="sb-footer-columns">
          <div className="sb-footer-column">
            <div className="sb-small">{copy.navLabel}</div>
            <div className="sb-footer-links">
              {links.map((l) =>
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
          <div className="sb-footer-column">
            <div className="sb-small">{copy.socialLabel}</div>
            <div className="sb-profiles">
              {social.map((p) => (
                <a key={p.network} href={p.href} target="_blank" rel="noopener noreferrer" aria-label={p.network} title={p.network} className="sb-profile">
                  <ProfileIcon network={p.network} />
                </a>
              ))}
            </div>
          </div>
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
