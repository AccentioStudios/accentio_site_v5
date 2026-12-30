import type { ReactNode } from "react";
import { buttonVariants } from "@accentiostudios/excelsior/react/button";
import { cn } from "@accentiostudios/excelsior/react/cn";
import { Icon } from "@accentiostudios/excelsior/react/icon";
import { LabsOpening } from "@/app/_components/labs-opening";
import type { Lang } from "@/bootstrap/i18n/locale";
import type { Headline } from "@/feature/core/home/domain/entity/home.entity";
import type { LabsCopy } from "@/feature/core/labs/domain/entity/lab-project.entity";
import type { PaymentsFeature, PaymentsPage } from "@/feature/core/labs/domain/entity/payments-page.entity";
import { LabEntrances } from "../client/lab-entrances.client";
import { LabSectionNav } from "../client/lab-section-nav.client";
import { LabSpotlight } from "../client/lab-spotlight.client";
import { PaymentsWaitlist } from "../client/payments-waitlist.client";
import { Accent, LabFooter, LabHeader, type LabFooterCopy } from "./lab-parts.view";
import { LabRoute } from "./lab-route.view";
import { AgentsScene, ChargeScene, ContractsScene, InvoicesScene, LicensesScene, PortalScene, ProjectsScene } from "./payments-scenes.view";
import { PaymentsHeroTour } from "./payments-tour.view";

/** The portal of the customers of Accentio Payments. */
const COMMAND_CENTER = "https://pay.accentiostudios.com/holder";
/** The other way in: an email to Accentio. */
const TALK = "mailto:hello@accentiostudios.com?subject=Accentio%20Payments";

/** The white pill of the main action, on the blue of Payments. */
const WHITE_PILL = "bg-white text-background hover:not-data-disabled:bg-white/88 focus-visible:ring-white dark:focus-visible:ring-white";

/**
 * The page of Accentio Payments (ACC-247): what it does, part by part, for a company that comes from
 * Accentio Labs, and the waitlist to get it. Everything on it is already built; only the access is
 * still to come.
 *
 * The page sits in a frame of thin lines: two at the sides of the content and one across the screen
 * between sections, so each part of the product gets its own cell (payments.css).
 */
export function PaymentsPageView({ page, copy, footer, lang }: { page: PaymentsPage; copy: LabsCopy; footer: LabFooterCopy; lang: Lang }) {
  const home = `/${lang}`;
  const contact = `${home}?product=${encodeURIComponent(page.name)}#contact`;
  const scene = { copy: page.scenes, lang };
  const sections = [
    { id: "charge", label: page.charge.nav },
    { id: "invoices", label: page.invoices.nav },
    { id: "contracts", label: page.contracts.nav },
    { id: "projects", label: page.projects.nav },
    { id: "licenses", label: page.licenses.nav },
    { id: "agents", label: page.agents.nav },
    { id: "command-center", label: page.portal.nav },
    { id: "security", label: page.security.nav },
    { id: "instance", label: page.instance.nav },
  ];

  return (
    <div className="payments-page relative isolate overflow-clip">
      <LabsOpening />
      <LabEntrances />
      <LabSpotlight />
      <LabHeader lang={lang} backToLabs={copy.backToLabs}>
        <a href={COMMAND_CENTER} className={cn(buttonVariants({ variant: "outline", shape: "pill" }), "max-rail:hidden")}>
          {page.commandCenter}
          <Icon name="arrow-right" size={16} />
        </a>
      </LabHeader>

      <main>
        <section className="pay-row pay-row-open">
          <div className="pay-wrap">
            <div className="payments-hero-words relative isolate flex [view-transition-name:lab-words] flex-col items-center px-(--pay-pad) pt-[clamp(48px,7vw,104px)] pb-[clamp(40px,5vw,72px)] text-center">
              {/* two lights of Accentio drift behind the name (payments.css) */}
              <span aria-hidden="true" className="pay-aurora" />
              <h1 className="font-headline text-site-display font-semibold tracking-[-0.03em]">{page.name}</h1>
              <p className="mt-6 max-w-[34ch] font-headline text-[clamp(20px,2.3vw,30px)] leading-[1.3] font-medium tracking-[-0.01em] text-balance">
                <span className="text-foreground">
                  <Accent headline={page.statement} className="text-(--accentio-blue-variant)" />.
                </span>{" "}
                <span className="text-(--gray-400)">{page.what}</span>
              </p>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
                <a href="#waitlist" className={cn(buttonVariants({ size: "cta-lg", shape: "pill" }), WHITE_PILL, "max-rail:h-12 max-rail:px-5")}>
                  {page.join}
                </a>
                <a href={COMMAND_CENTER} className="inline-flex min-h-11 items-center gap-1.5 rounded-sm font-medium underline-offset-4 outline-hidden hover:underline focus-visible:ring-3 focus-visible:ring-ring">
                  {page.commandCenter}
                  <Icon name="arrow-right" size={16} />
                </a>
              </div>
            </div>
            {/* the color of the card on the home page grows into this band (labs-opening.css) */}
            <Band transition>
              <PaymentsHeroTour tour={page.tour} scenes={page.scenes} lang={lang} />
            </Band>
          </div>
        </section>

        <LabSectionNav items={sections} label={copy.sectionsLabel} logo={{ href: `${home}#labs`, label: copy.backToLabs }} action={{ href: "#waitlist", label: page.waitlist.nav }} />

        <section className="pay-row">
          <div className="pay-wrap pay-cells wide:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div className="pay-cell">
              <h2 className="lab-fade max-w-[14ch] font-headline text-site-title font-medium tracking-[-0.02em] text-balance">
                <Accent headline={page.overview.headline} className="lab-accent inline-block origin-bottom text-(--accentio-blue-variant)" />
              </h2>
            </div>
            <div className="pay-cell flex flex-col gap-5 text-site-lead text-pretty text-muted-foreground">
              {page.overview.paragraphs.map((text, i) => (
                <p key={text} className={cn("lab-fade max-w-[56ch]", i === page.overview.paragraphs.length - 1 && "text-foreground")}>{text}</p>
              ))}
            </div>
          </div>
        </section>

        <section className="pay-row">
          <div className="pay-wrap pay-cells wide:grid-cols-2">
            <Feature id="charge" tone="blue" feature={page.charge} scene={<ChargeScene {...scene} />} />
            <Feature id="invoices" tone="teal" feature={page.invoices} scene={<InvoicesScene {...scene} />} />
            <Feature id="contracts" tone="gold" feature={page.contracts} scene={<ContractsScene {...scene} />} />
            <Feature id="projects" tone="purple" feature={page.projects} scene={<ProjectsScene {...scene} />} />
            <Feature id="licenses" tone="coral" feature={page.licenses} scene={<LicensesScene {...scene} />} />
            <Feature id="agents" tone="purple" feature={page.agents} scene={<AgentsScene {...scene} />} />
          </div>
        </section>

        <section id="command-center" className="pay-row scroll-mt-10">
          <div className="pay-wrap">
            <div className="pay-cell flex flex-col items-start gap-8 wide:flex-row wide:items-end wide:justify-between">
              <Words headline={page.portal.headline} lead={page.portal.lead} />
              <a href={COMMAND_CENTER} className={cn(buttonVariants({ size: "cta-lg", shape: "pill" }), WHITE_PILL, "lab-fade flex-none")}>
                {page.portal.action}
              </a>
            </div>
            <Band>
              <div className="pay-parallax lab-cue mx-auto w-full max-w-[560px]">
                <PortalScene {...scene} areas={[page.scenes.invoices.title, page.scenes.contracts.title, page.projects.nav, page.scenes.licenses.title]} />
              </div>
            </Band>
          </div>
        </section>

        <section id="security" className="pay-row scroll-mt-10">
          <div className="pay-wrap">
            <div className="pay-cell">
              <Words headline={page.security.headline} lead={page.security.lead} />
            </div>
            <dl className="pay-cells rail:grid-cols-2">
              {page.security.items.map((item) => (
                <div key={item.title} className="pay-cell pay-lit lab-fade">
                  <dt className="font-headline text-[20px] leading-7 font-medium tracking-[-0.01em] text-balance">{item.title}</dt>
                  <dd className="mt-2 max-w-[52ch] text-site-body text-pretty text-muted-foreground">{item.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="instance" className="pay-row scroll-mt-10">
          <div className="pay-wrap">
            <div className="pay-cell">
              <Words headline={page.instance.headline} lead={page.instance.lead} />
              <div className="mt-12">
                <LabRoute steps={page.instance.steps} />
              </div>
            </div>
          </div>
        </section>

        <section id="waitlist" className="pay-row scroll-mt-10">
          <div className="pay-wrap pay-cells wide:grid-cols-[minmax(0,1fr)_minmax(0,560px)]">
            <div className="pay-cell">
              <Words headline={page.waitlist.headline} lead={page.waitlist.lead} />
            </div>
            <div className="pay-cell lab-fade">
              <PaymentsWaitlist copy={page.waitlist} privacy={`${home}/company/privacy`} contact={TALK} />
            </div>
          </div>
        </section>
      </main>

      <LabFooter footer={footer} lang={lang} contact={contact} />
    </div>
  );
}

/**
 * The title of a section in two tones: the headline, and its lead right after it in the muted color,
 * as one paragraph to the eye. They stay a heading and a paragraph for a screen reader.
 */
function Words({ headline, lead, level = 2 }: { headline: Headline; lead: string; level?: 2 | 3 }) {
  const Title = level === 2 ? "h2" : "h3";
  return (
    <div
      className={cn(
        "lab-fade font-headline font-medium tracking-[-0.015em] text-pretty",
        level === 2 ? "max-w-[38ch] text-[clamp(24px,2.6vw,34px)] leading-[1.25]" : "max-w-[44ch] text-[clamp(18px,1.5vw,21px)] leading-[1.4]",
      )}
    >
      <Title className="inline text-foreground">
        <Accent headline={headline} className="lab-accent inline-block origin-bottom pay-tone" />.
      </Title>{" "}
      <p className="inline text-(--gray-400)">{lead}</p>
    </div>
  );
}

/**
 * The band that holds a drawing of the product: the blue of Payments over a fine grid, under the
 * line with the colors of the parts of the product. `transition` lets the card of the home page grow
 * into it.
 */
function Band({ children, transition }: { children: ReactNode; transition?: boolean }) {
  return (
    <div className="pay-band relative">
      <span aria-hidden="true" className={cn("payments-window pay-paper absolute inset-0", transition && "[view-transition-name:lab-window]")} />
      <span aria-hidden="true" className="pay-spectrum" />
      <div className="relative">{children}</div>
    </div>
  );
}

/** The color of a part of the product: its tiles, its checks, its italic word and the wash of its cell. */
type Tone = "blue" | "teal" | "gold" | "purple" | "coral";

/** A part of the product, in its cell: its drawing on top, its words and what it lets you do below. */
function Feature({ id, tone, feature, scene }: { id: string; tone: Tone; feature: PaymentsFeature; scene: ReactNode }) {
  return (
    <article id={id} data-tone={tone} className="pay-cell pay-feature pay-lit scroll-mt-10">
      {/* the drawing drifts slower than the page, over the wash of its color (payments.css) */}
      <div className="pay-stage">
        <div className="pay-parallax lab-cue mx-auto w-full max-w-[520px]">{scene}</div>
      </div>
      <div className="mt-10">
        <Words headline={feature.headline} lead={feature.lead} level={3} />
        {feature.points.length > 0 && (
          <ul className="mt-6 flex flex-col gap-2.5 text-site-body text-muted-foreground">
            {feature.points.map((point) => (
              <li key={point} className="lab-fade flex gap-3">
                <Icon name="check" size={18} className="pay-tone mt-[3px] flex-none" />
                <span className="text-pretty">{point}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
