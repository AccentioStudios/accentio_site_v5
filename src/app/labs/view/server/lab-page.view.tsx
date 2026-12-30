import type { ReactNode } from "react";
import { buttonVariants } from "@accentiostudios/excelsior/react/button";
import { cn } from "@accentiostudios/excelsior/react/cn";
import { LabsOpening } from "@/app/_components/labs-opening";
import type { Lang } from "@/bootstrap/i18n/locale";
import type { LabProject, LabsCopy } from "@/feature/core/labs/domain/entity/lab-project.entity";
import { LabEntrances } from "../client/lab-entrances.client";
import { LabSectionNav } from "../client/lab-section-nav.client";
import { LabFooter, LabHeader, Light, Accent, SectionTitle, SectionWords, type LabFooterCopy } from "./lab-parts.view";
import { LabRoute } from "./lab-route.view";

export type { LabFooterCopy };

/**
 * The page of an Accentio Labs product: what it is, the shapes it comes in, a demo to use, the panel
 * of the business, the questions before an order and the steps to get one. Links to the home page
 * are plain `<a>`: the two pages use different stylesheets, so they need a full page load.
 */
export function LabPageView({
  project,
  copy,
  footer,
  lang,
  background,
  pattern,
  art,
  forms,
  demo,
  panel,
}: {
  project: LabProject;
  copy: LabsCopy;
  footer: LabFooterCopy;
  lang: Lang;
  /** Color of the first screen. White text has to read over it. */
  background: string;
  /** Drawn over that color, behind the words and the art. */
  pattern?: ReactNode;
  art: ReactNode;
  /** The drawings of the shapes, with their words. */
  forms: ReactNode;
  /** The controls and the stage, two items of the grid of the section. */
  demo: ReactNode;
  panel: ReactNode;
}) {
  const home = `/${lang}`;
  // the contact form reads the product, and starts with it chosen
  const contact = `${home}?product=${encodeURIComponent(project.name)}#contact`;
  const sections = [
    { id: "forms", label: copy.sections.forms },
    { id: "demo", label: copy.sections.demo },
    { id: "questions", label: copy.sections.questions },
    { id: "order", label: copy.sections.order },
  ];

  return (
    // the lights stay inside this box, behind everything in it
    <div className="relative isolate overflow-clip">
      <LabsOpening />
      <LabEntrances />
      <Light color="purple" className="-top-[34vw] -right-[30vw]" />
      <LabHeader lang={lang} backToLabs={copy.backToLabs} />

      <main>
        <section
          className="relative mx-3 grid overflow-hidden rounded-[24px] text-white rail:mx-6 rail:rounded-[32px] wide:min-h-[min(620px,72svh)] wide:grid-cols-2"
        >
          {/* the art of the card on the home page grows into this layer (labs-opening.css) */}
          <span aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-[inherit] [view-transition-name:lab-window]" style={{ background }}>
            {pattern}
          </span>
          <div className="relative z-10 flex [view-transition-name:lab-words] flex-col items-start justify-center px-[calc(var(--site-gutter)-12px)] pt-12 rail:px-[calc(var(--site-gutter)-24px)] rail:pt-16 wide:pr-0 wide:pb-16">
            <h1 className="font-headline text-site-display font-bold">{project.name}</h1>
            <p className="mt-5 max-w-[20ch] font-headline text-site-title font-medium text-balance">
              <Accent headline={project.statement} />
            </p>
            <p className="mt-4 max-w-[36ch] text-site-lead text-balance">{project.what}</p>
            <a
              href={contact}
              className={cn(
                buttonVariants({ size: "cta-lg", shape: "pill" }),
                "mt-8 bg-white text-background hover:not-data-disabled:bg-white/88 focus-visible:ring-white max-rail:h-12 max-rail:px-5 dark:focus-visible:ring-white",
              )}
            >
              {project.action}
            </a>
          </div>
          {art}
        </section>

        <LabSectionNav items={sections} label={copy.sectionsLabel} logo={{ href: `${home}#labs`, label: copy.backToLabs }} />

        <section className="relative px-(--site-gutter) py-[clamp(56px,8vw,112px)]">
          <Light color="wine" className="-top-[37vw] -left-[27vw]" />
          <div className="grid gap-x-16 gap-y-8 wide:grid-cols-[minmax(0,1fr)_minmax(560px,1fr)]">
            <SectionTitle headline={project.overview.headline} />
            <div className="flex max-w-[62ch] flex-col gap-5 text-site-lead text-pretty text-muted-foreground">
              {project.overview.paragraphs.map((text) => (
                <p key={text} className="lab-fade">{text}</p>
              ))}
            </div>
          </div>
        </section>

        <section id="forms" className="relative scroll-mt-10 px-(--site-gutter) pb-[clamp(56px,8vw,112px)]">
          <SectionWords headline={project.forms.headline} lead={project.forms.lead} />
          <div className="mt-10">{forms}</div>
        </section>

        <section
          id="demo"
          className="relative grid scroll-mt-10 gap-x-16 gap-y-8 px-(--site-gutter) pb-[clamp(56px,8vw,112px)] wide:grid-cols-[minmax(380px,1fr)_minmax(0,700px)] wide:grid-rows-[auto_auto_1fr]"
        >
          <Light color="blue" className="-top-[12vw] -right-[34vw]" />
          <Light color="purple" className="-bottom-[42vw] -left-[42vw]" />
          <SectionWords headline={project.demo.headline} lead={project.demo.lead} />
          {demo}
          <p className="lab-fade text-site-label text-muted-foreground max-rail:hidden wide:self-end">{project.demo.note}</p>
        </section>

        <section className="relative grid gap-x-16 gap-y-8 px-(--site-gutter) pb-[clamp(56px,8vw,112px)] wide:grid-cols-[minmax(320px,1fr)_minmax(0,700px)] wide:grid-rows-[auto_1fr]">
          <SectionWords headline={project.panel.headline} lead={project.panel.lead} />
          <div className="wide:col-start-2 wide:row-span-2 wide:row-start-1">{panel}</div>
          <a href={contact} className={cn(buttonVariants({ variant: "link", size: "cta-lg" }), "lab-fade justify-self-start self-start px-0")}>
            {project.action}
          </a>
        </section>

        <section id="questions" className="scroll-mt-10 px-(--site-gutter) pb-[clamp(56px,8vw,112px)]">
          <SectionTitle headline={project.questions.headline} />
          <dl className="lab-questions mt-10">
            {project.questions.items.map((item) => (
              <div key={item.question} className="lab-fade relative grid gap-x-16 gap-y-2 py-7 not-first:before:absolute not-first:before:inset-x-0 not-first:before:top-0 not-first:before:h-px not-first:before:origin-left not-first:before:bg-border first:pt-0 last:pb-0 wide:grid-cols-[minmax(0,1fr)_minmax(560px,1fr)]">
                <dt className="font-headline text-[22px] leading-7 font-semibold text-balance">{item.question}</dt>
                <dd className="max-w-[62ch] text-site-body text-pretty text-muted-foreground">{item.answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="order" className="relative scroll-mt-10 px-(--site-gutter) pb-[clamp(56px,8vw,112px)]">
          <Light color="wine" className="-top-[36vw] -right-[34vw]" />
          <SectionTitle headline={project.order.headline} />
          <div className="mt-12">
            <LabRoute steps={project.order.steps} />
          </div>
          <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-3">
            <a href={contact} className={buttonVariants({ size: "cta-lg", shape: "pill" })}>
              {project.action}
            </a>
            <a href={`${home}#labs`} className={cn(buttonVariants({ variant: "link", size: "cta-lg" }), "px-0")}>
              {copy.more}
            </a>
          </div>
        </section>
      </main>

      <LabFooter footer={footer} lang={lang} contact={contact} />
    </div>
  );
}
