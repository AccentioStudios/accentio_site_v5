/**
 * Home content domain entities.
 * Framework-agnostic: no React, no Next imports. These describe the content
 * of the "El viaje de crear" storyboard landing experience.
 */

/** A top-nav item: either jumps the scroller to a slide, or (when `href` is
 * set) links out to an external URL. */
export interface NavItem {
  label: string;
  /** Zero-based slide index the chrome nav scrolls to via the viewmodel. */
  target?: number;
  /** External URL — when set the item renders as an anchor (new tab). */
  href?: string;
  /** Stays in the header on phones; the others move to the footer. */
  keepOnMobile?: boolean;
}

/** One stop of the lab's method, on the orbit around the rocket. */
export interface MethodStep {
  name: string;
  description: string;
}

/** A question the lab works on, answered in full by an article of the blog. */
export interface ResearchTopic {
  question: string;
  /** What the article found, in one or two sentences. */
  finding: string;
  /** Article URL. */
  href: string;
  /** Image URL, served by the blog. */
  photo: string;
}

/** A product of Accentio Labs, the studio's product lab. */
export interface LabProduct {
  name: string;
  /** One or two sentences: what it is, then what it does for you. */
  description: string;
  /** Color behind the photo or the logo. */
  background: string;
  /** Image srcs (served from /public). A photo behind a logo is already dimmed in the file. */
  photo?: string;
  logo?: string;
  /** The logo comes alive with this animation once it loads. */
  animation?: "maneki-cat";
  /** Share of the card's art the logo fills, e.g. "60%". */
  logoWidth?: string;
  /** Last line of the card. Opens `page`, links to `href` or flies to `target`; plain text without them. */
  action: string;
  /** Path of its page on this site, without the language. */
  page?: string;
  href?: string;
  /** Zero-based slide index. */
  target?: number;
}

/** A subject to choose in the contact form. */
export interface ContactTopic {
  label: string;
  /** The one about our own products: a link from the page of a product chooses it. */
  products?: boolean;
}

/** A project with a partner, told as the question it answered. */
export interface Project {
  question: string;
  name: string;
  description: string;
  /** What changed for the partner. */
  result: string;
}

/** A client testimonial card. */
export interface Testimonial {
  quote: string;
  author: string;
  role: string;
  /** Avatar image src (served from /public). */
  avatar: string;
}

/** A public profile, of the studio or of someone on the team. */
export interface Profile {
  network: "LinkedIn" | "GitHub" | "X" | "Instagram" | "YouTube";
  href: string;
}

/** Someone on the studio's team. */
export interface TeamMember {
  name: string;
  role: string;
  bio: string;
  /** Portrait src (served from /public). */
  photo: string;
  profiles: Profile[];
}

/** A client's logo, shown on the dark strip under the hero. */
export interface ClientLogo {
  name: string;
  /** Image src (served from /public). */
  src: string;
  /** Rendered height in px, tuned so the logos weigh the same. */
  height: number;
}

/** A single footer link — external when `href` is set, else it flies to a slide. */
export interface FooterLink {
  label: string;
  /** External URL. When set the item renders as an anchor. */
  href?: string;
  /** Zero-based slide index. */
  target?: number;
}

/** Contact block in the footer / landing section. */
export interface ContactInfo {
  email: string;
  note: string;
}

/**
 * A headline split into three parts so the ACCENT renders italic — the brand's
 * "regla madre": one word per headline carries *el acento*. Keep `pre`/`post`
 * trailing/leading spaces in the copy; the view concatenates verbatim.
 */
export interface Headline {
  pre: string;
  accent: string;
  post: string;
}

/** Every translatable string rendered by the storyboard sections. */
export interface HomeCopy {
  hero: {
    headline: Headline;
    lead: string;
    cta: string;
    /** Line over the client logos. */
    logosLabel: string;
  };
  planetFront: { headline: Headline };
  planetBehind: { headline: Headline };
  belt: { headline: Headline };
  /** The headline breaks in two lines after the accent: the rocket flies between them. */
  journey: { headline: Headline; body: string };
  method: { headline: Headline };
  research: {
    headline: Headline;
    lead: string;
    /** Link of every question. */
    read: string;
    climax: Headline;
  };
  labs: {
    headline: Headline;
    lead: string;
    /** Names of the two wheel buttons, for screen readers. */
    previous: string;
    next: string;
  };
  projects: {
    headline: Headline;
    lead: string;
    /** The maintenance service, for someone who already has an app. */
    maintenance: string;
    maintenanceLink: { label: string; target: number };
  };
  team: { headline: Headline; lead: string };
  blog: { headline: Headline; lead: string; visit: string };
  contact: {
    headline: Headline;
    nameLabel: string;
    topicLabel: string;
    /** Follows the label of a field that can stay empty. */
    optional: string;
    messageLabel: string;
    send: string;
    /** Shown once the mail app was asked to open. */
    openedHint: string;
    /** Subject of the email; the visitor's name follows it. */
    mailSubject: string;
    /** Titles of the three footer columns. */
    navLabel: string;
    socialLabel: string;
    contactLabel: string;
    privacy: string;
  };
}

/** The full content model for the home page. */
export interface HomeContent {
  /** All section chrome copy (headlines, labels, CTAs). */
  copy: HomeCopy;
  nav: NavItem[];
  /** Labels for the right-edge dot navigation (one per slide). */
  dotLabels: string[];
  method: MethodStep[];
  research: ResearchTopic[];
  /** The wheel opens with the first one in front, the second on its right and the last on its left. */
  labs: LabProduct[];
  projects: Project[];
  testimonial: Testimonial;
  team: TeamMember[];
  clientLogos: ClientLogo[];
  topics: ContactTopic[];
  blogUrl: string;
  footerLinks: FooterLink[];
  social: Profile[];
  contact: ContactInfo;
  copyright: string;
}
