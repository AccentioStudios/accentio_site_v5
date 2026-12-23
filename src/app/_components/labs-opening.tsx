import "./labs-opening.css";

/**
 * The card of a product opens into its page, and closes back into the card: see labs-opening.css.
 * The home page and the Labs pages render this. The rule goes inside the HTML, because Chrome can
 * paint the first frame before it reads a stylesheet, and then it skips the opening. A browser
 * without view transitions, and a visitor who asks for reduced motion, get a plain page load.
 */
export function LabsOpening() {
  return (
    <style href="labs-opening" precedence="default">
      {"@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }"}
    </style>
  );
}
