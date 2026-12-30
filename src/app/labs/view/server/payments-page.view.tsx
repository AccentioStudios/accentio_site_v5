import type { ReactNode } from "react";
import { buttonVariants } from "@accentiostudios/excelsior/react/button";
import { cn } from "@accentiostudios/excelsior/react/cn";
import { Icon } from "@accentiostudios/excelsior/react/icon";
import { LabsOpening } from "@/app/_components/labs-opening";
import type { Lang } from "@/bootstrap/i18n/locale";
import type { LabsCopy } from "@/feature/core/labs/domain/entity/lab-project.entity";
import type { PaymentsFeature, PaymentsPage } from "@/feature/core/labs/domain/entity/payments-page.entity";
import { LabEntrances } from "../client/lab-entrances.client";
import { LabSectionNav } from "../client/lab-section-nav.client";
import { PaymentsWaitlist } from "../client/payments-waitlist.client";
import { Accent, LabFooter, LabHeader, Light, SectionTitle, SectionWords, type LabFooterCopy } from "./lab-parts.view";
import { LabRoute } from "./lab-route.view";
import { AgentsScene, ChargeScene, ContractsScene, InvoicesScene, LicensesScene, PortalScene, ProjectsScene } from "./payments-scenes.view";
import { PaymentsHeroTour } from "./payments-tour.view";

/** The portal of the customers of Accentio Payments. */
const COMMAND_CENTER = "https://pay.accentiostudios.com/holder";
/** The other way in: an email to Accentio. */
const TALK = "mailto:hello@accentiostudios.com?subject=Accentio%20Payments";

/**
 * The page of Accentio Payments (ACC-247): what it does, part by part, for a company that comes from
 * Accentio Labs, and the waitlist to get it. Everything on it is already built; only the access is
 * still to come.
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
    { id: "command-center", label: page.portal.nav },
    { id: "agents", label: page.agents.nav },
    { id: "security", label: page.security.nav },
    { id: "instance", label: page.instance.nav },
  ];

  return (
    <div className="payments-page relative isolate overflow-clip">
      <LabsOpening />
      <LabEntrances />
      <Light color="purple" className="-top-[34vw] -right-[30vw]" />
      <LabHeader lang={lang} backToLabs={copy.backToLabs}>
        <a
          href={COMMAND_CENTER}
          className={cn(buttonVariants({ variant: "outline", shape: "pill" }), "max-rail:hidden")}
        >
          {page.commandCenter}
          <Icon name="arrow-right" size={16} />
        </a>
      </LabHeader>

      <main>
        <section className="relative mx-3 grid overflow-hidden rounded-[24px] text-white rail:mx-6 rail:rounded-[32px] wide:min-h-[min(620px,72svh)] wide:grid-cols-2">
          {/* the color of the card on the home page grows into this layer (labs-opening.css) */}
          <span aria-hidden="true" className="payments-window absolute inset-0 overflow-hidden rounded-[inherit] [view-transition-name:lab-window]" />
          <div className="payments-hero-words relative z-10 flex [view-transition-name:lab-words] flex-col items-start justify-center px-[calc(var(--site-gutter)-12px)] pt-12 rail:px-[calc(var(--site-gutter)-24px)] rail:pt-16 wide:pr-0 wide:pb-16">
            <h1 className="font-headline text-site-display font-bold">{page.name}</h1>
            <p className="mt-5 max-w-[20ch] font-headline text-site-title font-medium text-balance">
              <Accent headline={page.statement} />
            </p>
            <p className="mt-4 max-w-[40ch] text-site-lead text-balance">{page.what}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href="#waitlist"
                className={cn(
                  buttonVariants({ size: "cta-lg", shape: "pill" }),
                  "bg-white text-background hover:not-data-disabled:bg-white/88 focus-visible:ring-white max-rail:h-12 max-rail:px-5 dark:focus-visible:ring-white",
                )}
              >
                {page.join}
              </a>
              <a href={COMMAND_CENTER} className="rounded-sm font-medium text-white underline-offset-4 outline-hidden hover:underline focus-visible:ring-3 focus-visible:ring-white rail:hidden">
                {page.commandCenter}
              </a>
            </div>
          </div>
          <PaymentsHeroTour tour={page.tour} scenes={page.scenes} lang={lang} />
        </section>

        <LabSectionNav items={sections} label={copy.sectionsLabel} logo={{ href: `${home}#labs`, label: copy.backToLabs }} action={{ href: "#waitlist", label: page.waitlist.nav }} />

        <section className="relative px-(--site-gutter) py-[clamp(56px,8vw,112px)]">
          <Light color="wine" className="-top-[37vw] -left-[27vw]" />
          <div className="grid gap-x-16 gap-y-8 wide:grid-cols-[minmax(0,1fr)_minmax(560px,1fr)]">
            <SectionTitle headline={page.overview.headline} />
            <div className="flex max-w-[62ch] flex-col gap-5 text-site-lead text-pretty text-muted-foreground">
              {page.overview.paragraphs.map((text) => (
                <p key={text} className="lab-fade">{text}</p>
              ))}
            </div>
          </div>
        </section>

        <Feature id="charge" tone="blue" feature={page.charge} scene={<ChargeScene {...scene} />} />
        <Feature id="invoices" tone="teal" feature={page.invoices} scene={<InvoicesScene {...scene} />} flip light="blue" />
        <Feature id="contracts" tone="gold" feature={page.contracts} scene={<ContractsScene {...scene} />} />
        <Feature id="projects" tone="purple" feature={page.projects} scene={<ProjectsScene {...scene} />} flip light="purple" />
        <Feature id="licenses" tone="coral" feature={page.licenses} scene={<LicensesScene {...scene} />} />

        <section id="command-center" className="relative scroll-mt-10 px-3 pb-[clamp(56px,8vw,112px)] rail:px-6">
          <div className="payments-window relative grid gap-x-16 gap-y-10 overflow-hidden rounded-[24px] px-[calc(var(--site-gutter)-12px)] py-[clamp(48px,6vw,88px)] text-white rail:rounded-[32px] rail:px-[calc(var(--site-gutter)-24px)] wide:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] wide:items-center">
            <div>
              <h2 className="lab-fade max-w-[16ch] font-headline text-site-headline font-bold text-balance">
                <Accent headline={page.portal.headline} className="lab-accent inline-block origin-bottom" />
              </h2>
              <p className="lab-fade mt-6 max-w-[52ch] text-site-lead text-pretty text-white/80">{page.portal.lead}</p>
              <a
                href={COMMAND_CENTER}
                className={cn(
                  buttonVariants({ size: "cta-lg", shape: "pill" }),
                  "lab-fade mt-8 bg-white text-background hover:not-data-disabled:bg-white/88 focus-visible:ring-white dark:focus-visible:ring-white",
                )}
              >
                {page.portal.action}
              </a>
            </div>
            <div className="pay-parallax lab-cue">
              <PortalScene {...scene} areas={[page.scenes.invoices.title, page.scenes.contracts.title, page.projects.nav, page.scenes.licenses.title]} />
            </div>
          </div>
        </section>

        <Feature id="agents" tone="purple" feature={page.agents} scene={<AgentsScene {...scene} />} flip light="wine" />

        <section id="security" className="relative scroll-mt-10 px-(--site-gutter) pb-[clamp(56px,8vw,112px)]">
          <SectionWords headline={page.security.headline} lead={page.security.lead} />
          <dl className="mt-10">
            {page.security.items.map((item) => (
              <div key={item.title} className="lab-fade relative grid gap-x-16 gap-y-2 py-7 not-first:before:absolute not-first:before:inset-x-0 not-first:before:top-0 not-first:before:h-px not-first:before:bg-border first:pt-0 last:pb-0 wide:grid-cols-[minmax(0,1fr)_minmax(560px,1fr)]">
                <dt className="font-headline text-[22px] leading-7 font-semibold text-balance">{item.title}</dt>
                <dd className="max-w-[62ch] text-site-body text-pretty text-muted-foreground">{item.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="instance" className="relative scroll-mt-10 px-(--site-gutter) pb-[clamp(56px,8vw,112px)]">
          <Light color="blue" className="-top-[30vw] -left-[36vw]" />
          <SectionWords headline={page.instance.headline} lead={page.instance.lead} />
          <div className="mt-12">
            <LabRoute steps={page.instance.steps} />
          </div>
        </section>

        <section id="waitlist" className="relative grid scroll-mt-10 gap-x-16 gap-y-10 px-(--site-gutter) pb-[clamp(56px,8vw,112px)] wide:grid-cols-[minmax(0,1fr)_minmax(0,560px)]">
          <Light color="wine" className="-top-[36vw] -right-[34vw]" />
          <SectionWords headline={page.waitlist.headline} lead={page.waitlist.lead} />
          <div className="lab-fade">
            <PaymentsWaitlist copy={page.waitlist} privacy={`${home}/company/privacy`} contact={TALK} />
          </div>
        </section>
      </main>

      <LabFooter footer={footer} lang={lang} contact={contact} />
    </div>
  );
}

/** The color of a section: its tiles, its checks, its italic word and the glow behind its drawing. */
type Tone = "blue" | "teal" | "gold" | "purple" | "coral";

/** A part of the product: its words and what it lets you do on one side, its drawing on the other. */
function Feature({ id, tone, feature, scene, flip, light }: { id: string; tone: Tone; feature: PaymentsFeature; scene: ReactNode; flip?: boolean; light?: "wine" | "purple" | "blue" }) {
  return (
    <section
      id={id}
      data-tone={tone}
      className="relative grid scroll-mt-10 items-center gap-x-16 gap-y-10 px-(--site-gutter) pb-[clamp(56px,8vw,112px)] wide:grid-cols-2"
    >
      {light && <Light color={light} className={flip ? "-top-[20vw] -left-[40vw]" : "-top-[20vw] -right-[40vw]"} />}
      <div className={cn(flip && "wide:order-2")}>
        <SectionWords headline={feature.headline} lead={feature.lead} />
        {feature.points.length > 0 && (
          <ul className="mt-8 flex flex-col gap-3 text-site-body">
            {feature.points.map((point) => (
              <li key={point} className="lab-fade flex gap-3">
                <Icon name="check" size={18} className="pay-tone mt-[3px] flex-none" />
                <span className="text-pretty">{point}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {/* the drawing drifts slower than the page, over the glow of its section (payments.css) */}
      <div className={cn("pay-stage w-full wide:max-w-[520px]", flip ? "wide:order-1" : "wide:justify-self-end")}>
        <div className="pay-parallax lab-cue">{scene}</div>
      </div>
    </section>
  );
}
