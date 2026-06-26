/**
 * Home content domain entities.
 * Framework-agnostic: no React, no Next imports. These describe the content
 * of the "El viaje de crear" storyboard landing experience.
 */

/** A top-nav item that jumps the scroller to a given slide index. */
export interface NavItem {
  label: string;
  /** Zero-based slide index the chrome nav scrolls to via the viewmodel. */
  target: number;
}

/** A studio service (the "Servicios" pinned-rocket sequence). */
export interface Service {
  num: string;
  name: string;
  description: string;
}

/** A licensable product world (the "Sistema de 3 mundos" section). */
export interface Product {
  name: string;
  /** CSS background for the planet sphere (radial gradient). */
  planet: string;
  /** Border color for the planet sphere. */
  border: string;
}

/** A delivered project ("Planetas que ya visitamos"). */
export interface Project {
  name: string;
  description: string;
  /** Outcome metric shown as a pill badge. */
  badge: string;
  /** Brand color for the badge + planet accent. */
  badgeColor: string;
  /** CSS background for the planet sphere (radial gradient). */
  planet: string;
  /** Border color for the planet sphere. */
  border: string;
}

/** A headline number ("Y los números lo prueban"). */
export interface Stat {
  value: string;
  label: string;
}

/** A client testimonial card (#SuccessStories). */
export interface Testimonial {
  quote: string;
  author: string;
  role: string;
  /** Avatar image src (served from /public). */
  avatar: string;
}

/** A footer link column. */
export interface FooterColumn {
  title: string;
  links: string[];
}

/** Contact block in the footer / landing section. */
export interface ContactInfo {
  email: string;
  note: string;
}

/** The full content model for the home page. */
export interface HomeContent {
  nav: NavItem[];
  /** Labels for the right-edge dot navigation (one per slide). */
  dotLabels: string[];
  services: Service[];
  products: Product[];
  projects: Project[];
  stats: Stat[];
  testimonial: Testimonial;
  /** Number of placeholder client logos to render in the trust strip. */
  clientCount: number;
  budgetOptions: string[];
  footerColumns: FooterColumn[];
  contact: ContactInfo;
  copyright: string;
}
