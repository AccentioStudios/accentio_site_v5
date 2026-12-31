import { Children, type ReactNode } from "react";
import { Badge } from "@accentiostudios/excelsior/react/badge";
import { buttonVariants } from "@accentiostudios/excelsior/react/button";
import { cn } from "@accentiostudios/excelsior/react/cn";
import { Icon } from "@accentiostudios/excelsior/react/icon";
import { LabsOpening } from "@/app/_components/labs-opening";
import type { Lang } from "@/bootstrap/i18n/locale";
import type { Headline } from "@/feature/core/home/domain/entity/home.entity";
import type { LabsCopy } from "@/feature/core/labs/domain/entity/lab-project.entity";
import type { PaymentsFeature, PaymentsPage } from "@/feature/core/labs/domain/entity/payments-page.entity";
import { GrainLight } from "../client/grain-light.client";
import { LabCueLoop } from "../client/lab-cue-loop.client";
import { LabEntrances } from "../client/lab-entrances.client";
import { LabSectionNav } from "../client/lab-section-nav.client";
import { LabSpotlight } from "../client/lab-spotlight.client";
import { PaymentsFilm } from "../client/payments-film.client";
import { PaymentsPartDialog } from "../client/payments-part-dialog.client";
import { PaymentsWaitlist } from "../client/payments-waitlist.client";
import { WHITE_PILL } from "../white-pill";
import { Accent, LabFooter, LabHeader, type LabFooterCopy } from "./lab-parts.view";
import { LabRoute } from "./lab-route.view";
import { McpMark } from "./mcp-mark.view";
import { AccessDetail, BudgetDetail, CodeDetail, DeadlineDetail, DeliverablesDetail, DriveDetail, LanguagesDetail, LogDetail, PixDetail, SavedCardDetail, TotalDetail, TransferDetail } from "./payments-details.view";
import { AgentsScene, ChargeScene, ContractsScene, InvoicesScene, LicensesScene, ProjectsScene } from "./payments-scenes.view";
import { PortalScene } from "./payments-portal-scene.view";
import { PaymentsWorksWith } from "./payments-works-with.view";
import { Sky, type SkyShape } from "./sky.view";

/** The portal of the customers of Accentio Payments. */
const COMMAND_CENTER = "https://pay.accentiostudios.com/holder";
/** The other way in: an email to Accentio. */
const TALK = "mailto:hello@accentiostudios.com?subject=Accentio%20Payments";
/** The share of a film of the panel hidden on the left: its menu, so the card opens on the content. */
const PANEL_MENU = 0.189;

/** The lights of the first screen: the blue of Accentio, the purple and the teal of the charts. */
const HERO_LIGHTS: [string, string, string] = ["var(--accentio-blue)", "var(--chart-3)", "var(--chart-2)"];

/**
 * The page of Accentio Payments (ACC-247): what it does, part by part, for a company that comes from
 * Accentio Labs, and the waitlist to get it. Everything on it is already built; only the access is
 * still to come.
 *
 * Each part of the product gets a card with one title and its drawing, and a window that opens with
 * the rest of it. A film of the real product sits in the bottom right corner of its card and runs past
 * its edges (payments.css).
 */
export function PaymentsPageView({ page, copy, footer, lang }: { page: PaymentsPage; copy: LabsCopy; footer: LabFooterCopy; lang: Lang }) {
  const home = `/${lang}`;
  const contact = `${home}?product=${encodeURIComponent(page.name)}#contact`;
  const scene = { copy: page.scenes, lang };
  const film = { lang, pause: page.films.pause, play: page.films.play };
  const part = { more: page.more, close: page.close, join: page.join, talk: { href: TALK, label: page.waitlist.talk.action } };
  const sections = [
    { id: "live", label: page.films.nav },
    { id: "features", label: page.features },
    { id: "command-center", label: page.portal.nav },
    { id: "security", label: page.security.nav },
    { id: "instance", label: page.instance.nav },
    { id: "faq", label: page.faq.nav },
  ];

  return (
    <div className="payments-page relative isolate overflow-clip">
      <LabsOpening />
      <LabEntrances />
      <LabCueLoop scope=".payments-page" />
      <LabSpotlight />
      <LabHeader lang={lang} backToLabs={copy.backToLabs}>
        <a href={COMMAND_CENTER} className={cn(buttonVariants({ variant: "outline", shape: "pill" }), "lab-touch max-rail:hidden")}>
          {page.commandCenter}
          <Icon name="arrow-right" size={16} />
        </a>
      </LabHeader>

      <main>
        <section className="pay-wrap">
          <div className="payments-hero-words relative isolate flex [view-transition-name:lab-words] flex-col items-center pt-[clamp(56px,8vw,112px)] pb-[clamp(40px,5vw,72px)] text-center">
            {/* the lights of Accentio, with film grain, drift behind the name (use-grain-light.vm.ts) */}
            <span aria-hidden="true" className="pay-hero-light">
              <GrainLight colors={HERO_LIGHTS} />
            </span>
            <h1 className="font-headline text-[clamp(44px,5.6vw,76px)] max-rail:text-[36px] leading-[1.04] font-semibold tracking-[-0.035em]">{page.name}</h1>
            <p className="mt-6 max-w-[48ch] text-[clamp(17px,1.5vw,20px)] max-rail:mt-4 max-rail:text-[15px] leading-[1.5] font-medium text-balance">
              <Accent headline={sentence(page.statement)} className="text-(--accentio-blue-variant)" />
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
              <a href="#waitlist" className={cn(buttonVariants({ size: "cta-lg", shape: "pill" }), WHITE_PILL, "max-rail:h-11 max-rail:px-5 max-rail:text-[15px]")}>
                {page.join}
              </a>
              <a href={COMMAND_CENTER} className="inline-flex min-h-11 items-center gap-1.5 rounded-sm font-medium max-rail:text-[15px] underline-offset-4 outline-hidden hover:underline focus-visible:ring-3 focus-visible:ring-ring">
                {page.commandCenter}
                <Icon name="arrow-right" size={16} />
              </a>
            </div>
            <PaymentsWorksWith {...page.worksWith} />
          </div>
          {/* the color of the card on the home page grows into this band (labs-opening.css) */}
          <Band transition>
            <PaymentsFilm id="tour" label={page.films.tour} crop={PANEL_MENU} stage {...film} />
          </Band>
        </section>

        <LabSectionNav items={sections} label={copy.sectionsLabel} logo={{ href: `${home}#labs`, label: copy.backToLabs }} action={{ href: "#waitlist", label: page.waitlist.nav }} />

        <section className="pay-wrap pay-section grid gap-5 wide:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] wide:items-baseline wide:gap-16">
          <h2 className="lab-fade max-w-[20ch] font-headline text-[clamp(26px,2.6vw,36px)] max-rail:text-[22px] leading-[1.15] font-medium tracking-[-0.02em] text-balance">
            <Accent headline={page.overview.headline} className="lab-accent inline-block origin-bottom text-(--accentio-blue-variant)" />
          </h2>
          <p className="lab-fade max-w-[54ch] text-[clamp(18px,1.5vw,21px)] leading-[1.6] text-balance max-rail:text-[15px]">
            {page.overview.text}
            <span className="text-(--gray-400) max-rail:hidden"> {page.overview.more}</span>
          </p>
        </section>

        <section id="live" className="pay-wrap pay-section scroll-mt-10">
          <Words headline={page.films.headline} lead={page.films.lead} />
          <div className="pay-bento mt-10">
            <Card tone="teal" sky="planes" title={page.films.invoices.name} lead={page.films.invoices.text} className="wide:col-span-7">
              <PaymentsFilm id="invoices" label={page.films.invoices.text} crop={PANEL_MENU} {...film} />
            </Card>
            <Card tone="blue" sky="dome" title={page.films.inbox.name} lead={page.films.inbox.text} className="wide:col-span-5">
              <PaymentsFilm id="inbox" label={page.films.inbox.text} crop={PANEL_MENU} {...film} />
            </Card>
            <Card tone="gold" sky="swell" title={page.films.audit.name} lead={page.films.audit.text} stage className="col-span-full">
              <PaymentsFilm id="audit" label={page.films.audit.text} crop={PANEL_MENU} stage {...film} />
            </Card>
          </div>
        </section>

        <section id="features" aria-label={page.features} className="pay-wrap pay-section scroll-mt-10">
          <div className="pay-bento">
            <Feature id="charge" tone="blue" sky="swell" feature={page.charge} {...part} span={4} scene={<ChargeScene {...scene} />}>
              <ChargeScene {...scene} />
              <PixDetail {...scene} />
              <TransferDetail {...scene} />
            </Feature>
            <Feature id="invoices" tone="teal" sky="dome" feature={page.invoices} {...part} span={4} scene={<InvoicesScene {...scene} />}>
              <TotalDetail {...scene} />
              <LanguagesDetail />
              <InvoicesScene {...scene} />
            </Feature>
            <Feature id="contracts" tone="gold" sky="planes" feature={page.contracts} {...part} span={4} alone scene={<ContractsScene {...scene} />}>
              <ContractsScene {...scene} />
              <DeadlineDetail {...scene} />
              <DriveDetail {...scene} />
            </Feature>
            {/* a still of the panel with one row lit, and that deliverable alive in front of it */}
            <article id="projects" data-tone="purple" className="pay-card pay-lit pay-part pay-still col-span-full scroll-mt-28">
              <Sky shape="planes" />
              <PartHead tone="purple" feature={page.projects} {...part}>
                <DeliverablesDetail {...scene} />
                <BudgetDetail {...scene} />
                <ProjectsScene {...scene} />
              </PartHead>
              <div className="pay-still-window">
                <div className="pay-still-screen">
                  {/* eslint-disable-next-line @next/next/no-img-element -- one file per language, already at its size */}
                  <img src={`/labs/payments/project.${lang}.webp`} alt={page.projects.still} width={1980} height={1800} loading="lazy" decoding="async" />
                  <span aria-hidden="true" className="pay-still-mark" />
                </div>
              </div>
              <div className="pay-still-piece lab-cue">
                <ProjectsScene {...scene} />
              </div>
            </article>
            <Feature id="licenses" tone="coral" sky="swell" feature={page.licenses} badge="SDK" {...part} span={7} scene={<LicensesScene {...scene} />}>
              <LicensesScene {...scene} />
              <CodeDetail />
              <SavedCardDetail {...scene} />
            </Feature>
            <Feature id="agents" tone="purple" sky="dome" feature={page.agents} badge={<><McpMark /> MCP</>} {...part} span={5} scene={<AgentsScene {...scene} />}>
              <AgentsScene {...scene} />
              <AccessDetail {...scene} />
              <LogDetail {...scene} />
            </Feature>
          </div>
        </section>

        <section id="command-center" className="pay-wrap pay-section scroll-mt-10">
          <article data-tone="coral" className="pay-card pay-lit flex flex-col wide:grid wide:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] wide:gap-10">
            <Sky shape="swell" />
            <div className="flex flex-col items-start gap-8 wide:py-4">
              <CardWords title={page.portal.headline} />
              <a href={COMMAND_CENTER} className={cn(buttonVariants({ size: "cta-lg", shape: "pill" }), WHITE_PILL, "lab-fade max-rail:h-11 max-rail:px-5 max-rail:text-[15px]")}>
                {page.portal.action}
              </a>
            </div>
            <PaymentsFilm id="portal" label={page.portal.film} tall {...film} />
            <PortalScene copy={page.scenes} />
          </article>
        </section>

        <section id="security" className="pay-wrap pay-section scroll-mt-10">
          <Words headline={page.security.headline} lead={page.security.lead} />
          <dl className="pay-bento mt-10">
            {page.security.items.map((item) => (
              <div key={item.title} className="pay-card pay-lit lab-fade wide:col-span-6">
                <dt className="font-headline text-[19px] leading-[1.45] font-medium tracking-[-0.01em] max-rail:text-[16px] text-balance">{item.title}</dt>
                <dd className="mt-2 max-w-[52ch] text-[16px] leading-[1.55] text-pretty text-(--gray-400) max-rail:text-[14px]">{item.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="instance" className="pay-wrap pay-section scroll-mt-10">
          <Words headline={page.instance.headline} lead={page.instance.lead} />
          <div className="mt-12">
            <LabRoute steps={page.instance.steps} />
          </div>
        </section>

        <section id="faq" className="pay-wrap pay-section grid scroll-mt-10 gap-10 wide:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] wide:items-baseline wide:gap-16">
          <div className="lab-fade flex flex-col items-start">
            <h2 className="font-headline text-[clamp(24px,2.2vw,30px)] max-rail:text-[20px] leading-[1.2] font-medium tracking-[-0.02em]">{page.faq.title}</h2>
            <a href={TALK} className={cn(buttonVariants({ variant: "outline", shape: "pill" }), "lab-touch mt-6")}>
              {page.waitlist.talk.action}
            </a>
          </div>
          <div className="pay-faq">
            {page.faq.items.map((item, i) => (
              <details key={item.question} className="pay-fold pay-faq-item" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-sm py-5 text-[17px] leading-6 font-medium max-rail:py-4 max-rail:text-[15px] outline-hidden focus-visible:ring-3 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <FoldSign />
                </summary>
                <p className="max-w-[60ch] pb-6 text-[16px] leading-[1.6] max-rail:text-[14px] text-pretty text-(--gray-400)">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="waitlist" tabIndex={-1} className="pay-wrap pay-section scroll-mt-10 outline-hidden">
          <div className="pay-card grid gap-10 wide:grid-cols-[minmax(0,1fr)_minmax(0,520px)] wide:gap-16">
            <Words headline={page.waitlist.headline} lead={page.waitlist.lead} />
            <div className="lab-fade">
              <PaymentsWaitlist copy={page.waitlist} lang={lang} privacy={`${home}/company/privacy`} contact={TALK} />
            </div>
          </div>
        </section>
      </main>

      <LabFooter footer={footer} lang={lang} contact={contact} />
    </div>
  );
}

/** A headline that reads as a sentence, with its full stop. */
const sentence = (headline: Headline): Headline => ({ ...headline, post: `${headline.post}.` });

/**
 * The title of a section in two tones: the headline, and its lead right after it in the muted color,
 * as one paragraph to the eye. They stay a heading and a paragraph for a screen reader.
 */
function Words({ headline, lead }: { headline: Headline; lead: string }) {
  return (
    <div className="lab-fade max-w-[34ch] font-headline text-[clamp(22px,2.1vw,28px)] max-rail:text-[18px] leading-[1.3] font-medium tracking-[-0.015em] text-pretty">
      <h2 className="inline text-foreground">
        <Accent headline={sentence(headline)} className="lab-accent inline-block origin-bottom pay-tone" />
      </h2>{" "}
      <p className="inline text-(--gray-400)">{lead}</p>
    </div>
  );
}

/** A paragraph whose first sentence is white and the rest muted, the way a card reads at a glance. */
function Lead({ text }: { text: string }) {
  const cut = text.search(/[.!?]\s/);
  const first = cut < 0 ? text : text.slice(0, cut + 1);
  const rest = cut < 0 ? "" : text.slice(cut + 1);
  return (
    <p className="mt-3 max-w-[52ch] text-[16px] leading-[1.55] text-pretty text-(--pay-muted) max-rail:mt-2 max-rail:text-[14px] max-rail:text-balance">
      <span className="text-foreground">{first}</span>
      {rest}
    </p>
  );
}

const CARD_TITLE = "font-headline text-(length:--pay-title) leading-[1.25] font-medium tracking-[-0.015em] text-balance";

/** The words of a card: its title on its own line and, if it has one, its lead in two tones under it. */
function CardWords({ title, lead, center }: { title: Headline | string; lead?: string; center?: boolean }) {
  return (
    <div className={cn("lab-fade", center && "rail:text-center rail:[&>p]:mx-auto")}>
      <h3 className={CARD_TITLE}>
        {typeof title === "string" ? title : <Accent headline={title} className="pay-tone" />}
      </h3>
      {lead && <Lead text={lead} />}
    </div>
  );
}

/** The color of a part of the product: its checks, its italic word and the waves of its card. */
type Tone = "blue" | "teal" | "gold" | "purple" | "coral";

/**
 * A card of the bento: its words on top, and what it shows below them, in the corner. A `stage` card
 * takes the whole row: its words centered, and the whole screen of the film centered below
 * them (on a phone it stays a corner, so the words of the film stay readable).
 */
function Card({ id, tone, sky, title, lead, stage, className, children }: { id?: string; tone: Tone; sky: SkyShape; title: Headline | string; lead: string; stage?: boolean; className?: string; children: ReactNode }) {
  return (
    <article id={id} data-tone={tone} className={cn("pay-card pay-lit flex scroll-mt-28 flex-col", stage && "pay-stage", className)}>
      <Sky shape={sky} />
      <CardWords title={title} lead={lead} center={stage} />
      {children}
    </article>
  );
}

/**
 * The band that holds the tour of the first screen: the blue of Payments with its own sky, under the
 * line with the colors of the parts of the product. `transition` lets the card of the home page grow
 * into it.
 */
function Band({ children, transition }: { children: ReactNode; transition?: boolean }) {
  return (
    <div className="pay-band relative">
      <span aria-hidden="true" className={cn("payments-window absolute inset-0", transition && "[view-transition-name:lab-window]")}>
        <Sky shape="swell" />
      </span>
      <span aria-hidden="true" className="pay-spectrum" />
      <div className="relative">{children}</div>
    </div>
  );
}

/** The columns a card takes on a wide screen, out of twelve: three, or two, to a row. */
const SPAN = { 4: "wide:col-span-4", 5: "wide:col-span-5", 7: "wide:col-span-7" };

/** What every part shares: the names of its buttons and the ways to get in. */
type PartProps = { feature: PaymentsFeature; tone: Tone; badge?: ReactNode; more: string; close: string; join: string; talk: { href: string; label: string }; children: ReactNode };

/** How the three drawings of a window sit on the sky, the wide one first. */
const PANE_SKIES: SkyShape[] = ["swell", "planes", "dome"];

/**
 * The title of a part and the arrow that opens its window. `badge` names how a
 * developer connects to the part: it follows the title, and goes under it where the line is full. `children` are the drawings of the window.
 */
function PartHead({ feature, tone, badge, more, close, join, talk, children }: PartProps) {
  const title = <Accent headline={feature.headline} className="pay-tone" />;
  return (
    <div className="pay-part-head">
      <div className="pay-part-title lab-fade flex flex-wrap items-center gap-x-3 gap-y-2">
        <h3 className={CARD_TITLE}>{title}</h3>
        {badge && (
          // filled with the color of its part, so it stands out next to the title; the mark of MCP blurs at the 12 px that a Badge gives its icons
          <Badge variant="solid" className="h-6 bg-(--tone) px-2.5 text-[13px] font-semibold text-(--brand-space-blue) [&>svg]:size-4!">
            {badge}
          </Badge>
        )}
      </div>
      <PaymentsPartDialog label={`${more}: ${feature.nav}`} close={close} title={title} tone={tone} lead={feature.lead} points={feature.points} join={join} talk={talk}>
        {Children.map(children, (drawing, i) => (
          <div className="pay-pane">
            <Sky shape={PANE_SKIES[i]} />
            <div className="lab-cue">{drawing}</div>
          </div>
        ))}
      </PaymentsPartDialog>
    </div>
  );
}

/**
 * A part of the product in its card: a title that explains it in two lines at most, and its drawing.
 * The arrow in the corner opens the rest, so the cards of a row read at a glance. Where the grid has
 * two columns, a card that is `alone` takes the row, its title beside its drawing, so it leaves no
 * hole next to it.
 */
function Feature({ id, sky, span, alone, scene, ...head }: PartProps & { id: string; sky: SkyShape; span: keyof typeof SPAN; alone?: boolean; scene: ReactNode }) {
  return (
    <article id={id} data-tone={head.tone} className={cn("pay-card pay-lit pay-part flex scroll-mt-28 flex-col", alone && "pay-alone", SPAN[span])}>
      <Sky shape={sky} />
      <PartHead {...head} />
      {/* the drawing drifts slower than the page, over the waves of its card (payments.css) */}
      <div className="pay-corner">
        <div className="pay-parallax lab-cue w-[min(520px,100%)]">{scene}</div>
      </div>
    </article>
  );
}

/** The plus of what opens in place: it turns into a minus. */
function FoldSign() {
  return (
    <svg aria-hidden viewBox="0 0 18 18" className="pay-fold-sign size-[18px] flex-none text-(--pay-muted)">
      <path d="M3 9h12" />
      <path className="pay-fold-bar" d="M9 3v12" />
    </svg>
  );
}
