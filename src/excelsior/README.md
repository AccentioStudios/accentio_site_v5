# Excelsior Design System

**Excelsior** is the design system of **Accentio Studios**. This folder is a
**self-contained, export-ready** React kit: design tokens, fonts, the custom
icon font, and core components. It depends only on **React** — nothing in
`app/`, `feature/`, or `bootstrap/` imports leak in — so it can be lifted out
into its own package (`@accentio/excelsior`) and reused across React apps.

## Install / use in this repo

Imported via the `@/excelsior` path alias.

```tsx
// 1. Load the stylesheet once, at the app root (e.g. src/app/layout.tsx)
import "@/excelsior/styles/excelsior.css";

// 2. Use components anywhere
import { Button, Badge, Card, Avatar, Icon, Material, tokens, cn } from "@/excelsior";

<html className="dark">            {/* primary theme = space blue */}
  <Button variant="brand" size="lg" pill>Iniciar el viaje ↓</Button>
</html>
```

## What's inside

| Path | What |
|---|---|
| `styles/excelsior.css` | Single CSS entry — `@import`s every token + font file. **Consumers import this once.** |
| `styles/tokens/colors.css` | Brand palette + light/dark semantic layer |
| `styles/tokens/typography.css` | Font families, weights, type ramp |
| `styles/tokens/spacing.css` | Spacing scale, radii, shadows |
| `styles/tokens/materials.css` | Topaz / Crystal / Metal materials + elevation `dp` tables |
| `styles/tokens/effects.css` | Ambient glows, motion tokens |
| `styles/tokens/fonts.css` | Montserrat + Inter (self-hosted variable woff2) + `Excelsior-Icons` |
| `styles/tokens/icons.css` | `.ex-<name>-icon` glyph classes (~150) |
| `styles/tokens/base.css` | Brand defaults for bare headings/links |
| `tokens/index.ts` | Tokens as JS values (`tokens.colors`, `tokens.gradients`, …) |
| `components/` | `Button`, `Badge`, `Card`, `Avatar`, `Icon`, `Material` |
| `assets/fonts/` | Montserrat/Inter variable `.woff2` (latin) + `Excelsior-Icons.woff` |
| `lib/cn.ts` | Tiny className joiner (no external dep) |

## Theming

Two themes via the semantic token layer. **Dark (space blue `#0E0B1E`) is the
primary** — set `class="dark"` (or `data-theme="dark"`) on `<html>`. Light is
the secondary lavender-white theme (default `:root`).

Components read semantic CSS variables (`--primary`, `--card`, `--border`, …),
so they re-skin automatically when the theme class changes.

## Brand quick reference

- **Primary:** Accentio Blue `#3BAAE2` + Accentio Red `#D81926` (lighter
  companions `#89D4F0` / `#F44848`).
- **Secondary:** Creativity Purple `#8308EC`, Tech Green `#45D6CE`, Clean Blue
  `#C6C0FC`, Space Blue `#0E0B1E`.
- **Type:** Montserrat (headlines) + Inter (body) + Calling Code (mono).
- **Radius:** base `0.8rem`; marketing CTAs & chips are pill.
- **Motion:** restrained — `cubic-bezier(0.4,0,0.2,1)`, 150/250/500ms; press
  `scale(0.98)`, hover opacity `0.90`.

## Extracting as a standalone package

This folder already carries its own `package.json` (`@accentio/excelsior`,
React peer dep, CSS `sideEffects`). To publish it:

1. Move `src/excelsior/` to its own repo / workspace package.
2. Add a build step (e.g. `tsup`/`vite` library mode) emitting `dist/` + types,
   and copy `assets/` + `styles/` to the package output.
3. Point `main`/`module`/`types`/`exports` at `dist/`.
4. Fonts are already self-hosted (variable woff2 in `assets/fonts/`, latin
   subset — no external font requests, works offline / behind blockers).

Until then it is consumed directly from source via the `@/excelsior` alias.
