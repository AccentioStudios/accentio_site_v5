# Excelsior Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up the `@accentio/excelsior` package with its token layer, build, packaging guards and the four components the site already uses, then cut the site over to the installed package.

**Architecture:** A private npm-workspaces repository publishing one package with per-component subpath exports. Components are seeded from shadcn's built `base-nova` registry JSON onto Base UI primitives, styled with Tailwind v4 utilities plus `cva`, and re-tokenised to the Accentio brand token layer. bunchee compiles to dual ESM and CJS while preserving per-file `'use client'`. Eleven output assertions guard the packaging failures that otherwise exit 0 in silence.

**Tech Stack:** React 19, TypeScript 5, Tailwind CSS v4, `@base-ui/react` 1.8.0, `class-variance-authority`, `cn`, bunchee 7, Vitest, Playwright, Vite (lab app), npm workspaces.

**Spec:** `docs/superpowers/specs/2026-09-09-excelsior-design-system-design.md`

**Scope:** Steps 1 through 5 of spec §10, plus Card, Icon and the lab page. Delivers the token layer, the build, the packaging guards, seven components, a page to review them all, and the site consuming the published package.

**Out of scope, each with its own plan:** the form atoms (Input, Switch, Checkbox, RadioGroup, Field, Tooltip, Label), the surface Dash needs on top (dropdown menu, menubar, navigation menu, select, dialog, popover, tabs, accordion, separator, scroll area, slider, progress, hover card, collapsible, table), the Scaffold, and ShaderSurface.

## Global Constraints

- React 19 only. `peerDependencies` declare `react: "^19"` and `react-dom: "^19"`. Never widen to match Base UI's own `^17 || ^18 || ^19`.
- Tailwind CSS v4 only, minimum 4.1, recommended 4.3.1 or above. No Tailwind v3, no Play CDN, no `@tailwindcss/browser`.
- `@base-ui/react` ^1.8.0 in `peerDependencies` and `devDependencies`, never in `dependencies`.
- Never write `@base-ui-components/react`. That package is deprecated and frozen.
- `sideEffects` is the array form `["*.css", "**/*.css"]`. Never `false`.
- The published `package.json` declares no `imports` field. The published code contains no `#` specifiers.
- `exports` never points at `.ts` or `.tsx`. Only `dist` and `styles` are published.
- No component writes a literal colour. Components read semantic tokens only.
- No `.tsx` file imports a `.css` file.
- Component text ships an English default and a per-instance override prop. No dictionary, no i18n dependency.
- Right-to-left is a non-goal. Scaffold sides use `edge="left"` and `edge="right"`.
- `'use client'` is the first thing in a file, above imports, with straight quotes. No per-file banners.
- Commit messages are English, Conventional Commits, and carry no `Co-Authored-By` trailer.
- Spanish prose in docs is neutral Spanish. Never voseo.

---

### Task 1: Repository skeleton

**Files:**
- Create: `package.json`, `.npmrc`, `.nvmrc`, `.editorconfig`, `.gitignore`, `tsconfig.base.json`, `SEED.md`
- Create: `packages/excelsior/package.json`, `packages/excelsior/tsconfig.json`
- Create: `packages/excelsior/src/atoms/.gitkeep`, `src/molecules/.gitkeep`, `src/organisms/.gitkeep`, `src/templates/.gitkeep`, `src/gpu/.gitkeep`

**Interfaces:**
- Consumes: nothing.
- Produces: the workspace root and the `packages/excelsior` workspace. Every later task adds files under `packages/excelsior/`.

- [ ] **Step 1: Create the repository and the root manifest**

```bash
mkdir excelsior && cd excelsior && git init
```

`package.json`:

```json
{
  "name": "excelsior-monorepo",
  "private": true,
  "type": "module",
  "workspaces": ["packages/*", "apps/*", "fixtures/*"],
  "scripts": {
    "build": "npm run build -w @accentio/excelsior",
    "test": "npm run test -w @accentio/excelsior",
    "guards": "npm run guards -w @accentio/excelsior"
  }
}
```

- [ ] **Step 2: Create the tooling files**

`.npmrc`:

```
@accentio:registry=https://npm.pkg.github.com/
```

`.nvmrc`:

```
22.12.0
```

`.gitignore`:

```
node_modules/
dist/
*.tgz
test-results/
playwright-report/
```

`tsconfig.base.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "skipLibCheck": true,
    "declaration": true,
    "isolatedModules": true,
    "verbatimModuleSyntax": true
  }
}
```

- [ ] **Step 3: Create the package manifest**

`packages/excelsior/package.json`. The `exports` map grows in Task 5; this is the starting shape.

```json
{
  "name": "@accentio/excelsior",
  "version": "1.0.0",
  "license": "UNLICENSED",
  "type": "module",
  "repository": {
    "type": "git",
    "url": "git+https://github.com/accentio/excelsior.git",
    "directory": "packages/excelsior"
  },
  "publishConfig": {
    "registry": "https://npm.pkg.github.com",
    "access": "restricted"
  },
  "sideEffects": ["*.css", "**/*.css"],
  "files": ["dist", "styles"],
  "exports": {
    "./package.json": "./package.json"
  },
  "peerDependencies": {
    "react": "^19",
    "react-dom": "^19",
    "@base-ui/react": "^1.8.0"
  },
  "dependencies": {
    "cn": "^0.2.6",
    "class-variance-authority": "^0.7.1"
  },
  "devDependencies": {
    "@base-ui/react": "^1.8.0",
    "react": "^19",
    "react-dom": "^19",
    "typescript": "^5.6.0"
  }
}
```

`packages/excelsior/tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": { "outDir": "dist", "rootDir": "src" },
  "include": ["src"]
}
```

- [ ] **Step 4: Record the seed provenance**

`SEED.md`:

```markdown
# Seed provenance

Components are copied from the built shadcn registry JSON. Re-seeding diffs
against these exact URLs, because the registry is built continuously and
carries no version field.

| What | Value |
|---|---|
| Style | `base-nova` |
| URL pattern | `https://ui.shadcn.com/r/styles/base-nova/<name>.json`, field `files[0].content` |
| Captured | 2026-09-10 |
| shadcn CLI | 4.21.0 |
| @base-ui/react | 1.8.0 |
| cn | 0.2.6 |
| Custom variants | vendored from `shadcn@4.21.0` `dist/tailwind.css` via `npx shadcn@latest eject` |

Re-seed with `npx shadcn add <item> --dry-run --diff`. There is no supported
standalone `diff` command.
```

- [ ] **Step 5: Install and verify the workspace resolves**

Run: `npm install`
Expected: exits 0, and `npm ls -w @accentio/excelsior --depth 0` lists `@accentio/excelsior@1.0.0`.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: scaffold the excelsior workspace"
```

---

### Task 2: Token level one

Level one is the raw custom properties on `:root` and `.dark`, inside `@layer base`. Unlayered declarations beat any consumer override regardless of import order, which is the silent cascade break the spec warns about.

**Files:**
- Create: `packages/excelsior/styles/tokens/colors.css`, `spacing.css`, `typography.css`, `effects.css`, `materials.css`
- Test: `packages/excelsior/test/tokens.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: the level-one custom properties that Task 3 maps into Tailwind namespaces. Names referenced later: `--primary`, `--primary-foreground`, `--background`, `--foreground`, `--card`, `--card-foreground`, `--popover`, `--popover-foreground`, `--secondary`, `--secondary-foreground`, `--muted`, `--muted-foreground`, `--accent`, `--accent-foreground`, `--destructive`, `--border`, `--input`, `--ring`, `--radius`, `--chart-1` to `--chart-5`, `--sidebar` and the eight `--sidebar-*`.

- [ ] **Step 1: Write the failing test**

`packages/excelsior/test/tokens.test.ts`:

```ts
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync(new URL('../styles/tokens/colors.css', import.meta.url), 'utf8')

const CONTRACT = [
  'background', 'foreground', 'card', 'card-foreground', 'popover',
  'popover-foreground', 'primary', 'primary-foreground', 'secondary',
  'secondary-foreground', 'muted', 'muted-foreground', 'accent',
  'accent-foreground', 'destructive', 'border', 'input', 'ring',
  'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5',
  'sidebar', 'sidebar-foreground', 'sidebar-primary',
  'sidebar-primary-foreground', 'sidebar-accent',
  'sidebar-accent-foreground', 'sidebar-border', 'sidebar-ring',
]

describe('colour tokens', () => {
  it.each(CONTRACT)('declares --%s', (name) => {
    expect(css).toMatch(new RegExp(`^\\s*--${name}:`, 'm'))
  })

  it('wraps the raw layer in @layer base', () => {
    expect(css).toMatch(/@layer base\s*\{/)
  })

  it('gives --ring a different value in light and dark', () => {
    const light = css.match(/:root\s*\{[\s\S]*?--ring:\s*([^;]+);/)?.[1]?.trim()
    const dark = css.match(/\.dark[\s\S]*?--ring:\s*([^;]+);/)?.[1]?.trim()
    expect(light).toBeDefined()
    expect(dark).toBeDefined()
    expect(light).not.toBe(dark)
  })

  it('keeps --border and --input opaque in dark', () => {
    const darkBlock = css.match(/\.dark[\s\S]*?\n\s*\}/)?.[0] ?? ''
    const values = [...darkBlock.matchAll(/--(?:border|input):\s*([^;]+);/g)].map((m) => m[1])
    expect(values).toHaveLength(2)
    for (const v of values) {
      expect(v).not.toMatch(/rgba|hsla|\/\s*[\d.]+\s*\)/)
    }
  })
})
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run test/tokens.test.ts -w @accentio/excelsior`
Expected: FAIL, cannot resolve `../styles/tokens/colors.css`.

- [ ] **Step 3: Port colors.css with the five corrections**

Copy `src/excelsior/styles/tokens/colors.css` from the site repo, then apply the corrections from spec §4.3. Wrap everything in `@layer base`.

```css
@layer base {
  :root {
    /* brand ramps unchanged from the brand manual */
    --blue-500: #3BAAE2;
    --blue-200: #89D4F0;
    --blue-700: #2E8AC0;
    /* … the rest of the 50–900 ramps, copied verbatim … */

    /* semantic layer */
    --primary: var(--blue-500);
    --primary-foreground: #FFFFFF;
    --border: #E4E0F5;
    --input: #EDEAFB;
    --ring: #2E8AC0;            /* CORRECTION: was #89D4F0, 1.53:1 on lavender */
    --muted: #F2EFFB;           /* CORRECTION: was --muted-background */
    --muted-foreground: #807E96;/* CORRECTION: the ink keeps the contract name */
    --muted-ink: var(--muted-foreground); /* one-way alias, no component reads it */
    --sidebar-primary: var(--primary);                      /* NEW */
    --sidebar-primary-foreground: var(--primary-foreground);/* NEW */
    --sidebar-ring: var(--ring);                            /* NEW */
    --radius: 0.8rem;
  }

  .dark,
  [data-theme="dark"] {
    --primary: var(--blue-200);
    --primary-foreground: #0E0B1E;
    --border: #262436;   /* CORRECTION: was rgba(255,255,255,.10), composited */
    --input: #2E2B40;    /* CORRECTION: was rgba(255,255,255,.15), composited */
    --ring: #89D4F0;
  }
}
```

Port `spacing.css`, `typography.css`, `effects.css` and `materials.css` the same way, each wrapped in `@layer base`. In `typography.css`, rename the type ramp to Tailwind's paired convention:

```css
@layer base {
  :root {
    --text-h1: 96px;
    --text-h1--line-height: 1.04;
    --text-h2: 60px;
    --text-h2--line-height: 1.08;
    /* … through --text-overline … */
  }
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run test/tokens.test.ts -w @accentio/excelsior`
Expected: PASS, all cases green.

- [ ] **Step 5: Commit**

```bash
git add packages/excelsior/styles/tokens packages/excelsior/test/tokens.test.ts
git commit -m "feat(tokens): port the brand token layer with the five contract corrections"
```

---

### Task 3: theme.css

**Files:**
- Create: `packages/excelsior/styles/theme.css`
- Test: `packages/excelsior/test/theme-css.test.ts`

**Interfaces:**
- Consumes: the level-one properties from Task 2.
- Produces: `styles/theme.css`, the sheet consumers import second. It carries the self-relative `@source`, the `@theme inline` map, the dark variant, the vendored `@custom-variant` bodies and the `@layer base` rules.

- [ ] **Step 1: Write the failing test**

`packages/excelsior/test/theme-css.test.ts`:

```ts
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync(new URL('../styles/theme.css', import.meta.url), 'utf8')

describe('theme.css', () => {
  it('opens with the self-relative @source', () => {
    expect(css.trimStart()).toMatch(/^@source\s+"\.\.\/dist\/\*\*\/\*\.\{js,mjs\}";/)
  })

  it('maps tokens with @theme inline, not bare @theme', () => {
    expect(css).toMatch(/@theme inline\s*\{/)
    expect(css).not.toMatch(/@theme\s*\{/)
  })

  it('declares the dark variant covering both selectors', () => {
    expect(css).toMatch(/@custom-variant dark \(&:where\(\.dark, \.dark \*, \[data-theme="dark"\], \[data-theme="dark"\] \*\)\);/)
  })

  it.each([
    'data-open', 'data-closed', 'data-checked', 'data-unchecked',
    'data-indeterminate', 'data-selected', 'data-disabled',
    'data-active', 'data-horizontal', 'data-vertical',
  ])('vendors the %s custom variant', (name) => {
    expect(css).toMatch(new RegExp(`@custom-variant ${name}\\s*\\{`))
  })

  it('keeps the vendored variants zero-specificity', () => {
    const block = css.match(/@custom-variant data-checked\s*\{[\s\S]*?\n\}/)?.[0] ?? ''
    expect(block).toContain(':where(')
  })

  it('records the vendoring provenance', () => {
    expect(css).toMatch(/vendorizado de shadcn@4\.21\.0/)
  })
})
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run test/theme-css.test.ts -w @accentio/excelsior`
Expected: FAIL, cannot resolve `../styles/theme.css`.

- [ ] **Step 3: Produce the vendored variant bodies**

Run once, in a scratch directory, and keep the output:

```bash
npm pack shadcn@4.21.0 && tar -xzf shadcn-4.21.0.tgz
cat package/dist/tailwind.css
```

Copy the `@custom-variant` blocks verbatim. They look like this:

```css
@custom-variant data-open {
  &:where([data-state="open"]), &:where([data-open]:not([data-open="false"])) { @slot; }
}
```

- [ ] **Step 4: Write theme.css**

```css
@source "../dist/**/*.{js,mjs}";

@import "./tokens/colors.css";
@import "./tokens/spacing.css";
@import "./tokens/typography.css";
@import "./tokens/effects.css";
@import "./tokens/materials.css";

@custom-variant dark (&:where(.dark, .dark *, [data-theme="dark"], [data-theme="dark"] *));

/* vendorizado de shadcn@4.21.0 dist/tailwind.css, 2026-09-10.
   La variante data-* nativa de Tailwind emite &[data-x], especificidad (0,2,0).
   Estas envuelven en :where(), especificidad (0,1,0), y las cadenas de clases de
   base-nova están escritas contra esa cascada. Ver spec §5.3. */
@custom-variant data-open {
  &:where([data-state="open"]), &:where([data-open]:not([data-open="false"])) { @slot; }
}
@custom-variant data-closed {
  &:where([data-state="closed"]), &:where([data-closed]:not([data-closed="false"])) { @slot; }
}
@custom-variant data-checked {
  &:where([data-state="checked"]), &:where([data-checked]:not([data-checked="false"])) { @slot; }
}
@custom-variant data-unchecked {
  &:where([data-state="unchecked"]), &:where([data-unchecked]:not([data-unchecked="false"])) { @slot; }
}
@custom-variant data-indeterminate {
  &:where([data-state="indeterminate"]), &:where([data-indeterminate]:not([data-indeterminate="false"])) { @slot; }
}
@custom-variant data-selected {
  &:where([data-state="selected"]), &:where([data-selected]:not([data-selected="false"])) { @slot; }
}
@custom-variant data-disabled {
  &:where([data-disabled]:not([data-disabled="false"])) { @slot; }
}
@custom-variant data-active {
  &:where([data-active]:not([data-active="false"])) { @slot; }
}
@custom-variant data-horizontal {
  &:where([data-orientation="horizontal"]), &:where([data-horizontal]) { @slot; }
}
@custom-variant data-vertical {
  &:where([data-orientation="vertical"]), &:where([data-vertical]) { @slot; }
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);
  --color-sidebar: var(--sidebar);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-ring: var(--sidebar-ring);

  /* brand ramps ADD names, never redefine a Tailwind one */
  --color-brand-50: var(--blue-50);
  --color-brand-500: var(--blue-500);
  --color-brand-900: var(--blue-900);

  --font-headline: var(--font-headline);
  --font-body: var(--font-body);
}

@layer base {
  * { @apply border-border outline-ring/50; }
  body { @apply bg-background text-foreground; }
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run test/theme-css.test.ts -w @accentio/excelsior`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add packages/excelsior/styles/theme.css packages/excelsior/test/theme-css.test.ts
git commit -m "feat(tokens): add theme.css with the self-relative source and vendored variants"
```

---

### Task 4: styles.css and the font assets

`styles.css` must stay valid on its own, loadable through a `<link>` outside any Tailwind graph. It carries no Tailwind at-rule.

**Files:**
- Create: `packages/excelsior/styles/styles.css`, `packages/excelsior/styles/icons.css`, `packages/excelsior/styles/fonts.css`
- Create: `packages/excelsior/styles/fonts/` (the five `.woff2` and one `.woff` copied from the site repo)
- Test: `packages/excelsior/test/styles-css.test.ts`

**Interfaces:**
- Consumes: nothing at build time.
- Produces: `styles/styles.css`, the sheet consumers import third, and the `.ex-icon` hook the `Icon` component applies.

- [ ] **Step 1: Write the failing test**

`packages/excelsior/test/styles-css.test.ts`:

```ts
import { readFileSync, existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const dir = new URL('../styles/', import.meta.url)
const read = (f: string) => readFileSync(new URL(f, dir), 'utf8')

describe('styles.css', () => {
  const all = ['styles.css', 'fonts.css', 'icons.css'].map(read).join('\n')

  it('carries no Tailwind at-rule', () => {
    expect(all).not.toMatch(/@apply|@theme|@source|@custom-variant|@utility/)
  })

  it('points every font url at the colocated folder', () => {
    const urls = [...all.matchAll(/url\((['"]?)([^)'"]+)\1\)/g)].map((m) => m[2])
    expect(urls.length).toBeGreaterThan(0)
    for (const u of urls) expect(u).toMatch(/^\.\/fonts\//)
  })

  it('ships every referenced font file', () => {
    const urls = [...all.matchAll(/url\((['"]?)(\.\/fonts\/[^)'"]+)\1\)/g)].map((m) => m[2])
    for (const u of urls) expect(existsSync(new URL(u, dir))).toBe(true)
  })

  it('scopes the icon font behind .ex-icon and drops the global selector', () => {
    const icons = read('icons.css')
    expect(icons).toMatch(/\.ex-icon\s*\{/)
    expect(icons).not.toMatch(/\[class\$="-icon"\]/)
    expect(icons).not.toMatch(/!important/)
  })
})
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run test/styles-css.test.ts -w @accentio/excelsior`
Expected: FAIL, cannot resolve `../styles/styles.css`.

- [ ] **Step 3: Copy the font files**

```bash
cp <site>/src/excelsior/assets/fonts/*.woff2 packages/excelsior/styles/fonts/
cp <site>/src/excelsior/assets/fonts/Excelsior-Icons.woff packages/excelsior/styles/fonts/
```

- [ ] **Step 4: Write the three sheets**

`packages/excelsior/styles/fonts.css`, with every url rewritten to the colocated folder:

```css
@font-face {
  font-family: 'Montserrat';
  src: url('./fonts/Montserrat-VF.woff2') format('woff2-variations');
  font-weight: 100 900;
  font-display: swap;
}
/* … Montserrat italic, Inter, Inter italic, Excelsior-Icons … */
```

`packages/excelsior/styles/icons.css`, replacing the global attribute selector:

```css
.ex-icon {
  font-family: 'Excelsior-Icons';
  font-style: normal;
  font-weight: normal;
  font-variant-ligatures: none;
  letter-spacing: normal;
  line-height: 1;
  speak: never;
  -webkit-font-smoothing: antialiased;
}

.ex-rocket-icon::before { content: "\e900"; }
/* … the remaining 144 glyph rules, content values copied verbatim … */
```

`packages/excelsior/styles/styles.css`:

```css
@import "./fonts.css";
@import "./icons.css";
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run test/styles-css.test.ts -w @accentio/excelsior`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add packages/excelsior/styles
git commit -m "feat(styles): add the standalone stylesheet with colocated font assets"
```

---

### Task 5: The build and the published shell

The shell proves the artifact shape before any real component exists. Its only export is a Button that renders a `div`.

**Files:**
- Create: `packages/excelsior/src/atoms/button/button.tsx`
- Modify: `packages/excelsior/package.json` (exports, scripts, devDependencies)
- Test: `packages/excelsior/test/build.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: `dist/atoms/button/button.mjs` and `.js`, plus the `./button` subpath. Task 9 replaces the component body without changing the subpath.

- [ ] **Step 1: Write the failing test**

`packages/excelsior/test/build.test.ts`:

```ts
import { execFileSync } from 'node:child_process'
import { readFileSync, existsSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'

const root = new URL('../', import.meta.url)

beforeAll(() => {
  execFileSync('npm', ['run', 'build'], { cwd: root.pathname, stdio: 'inherit', shell: true })
}, 120_000)

describe('the build', () => {
  it('emits both formats for ./button', () => {
    expect(existsSync(new URL('dist/atoms/button/button.mjs', root))).toBe(true)
    expect(existsSync(new URL('dist/atoms/button/button.js', root))).toBe(true)
  })

  it('emits types for ./button', () => {
    expect(existsSync(new URL('dist/atoms/button/button.d.mts', root))).toBe(true)
  })

  it('leaves the shell Button free of a client directive', () => {
    const mjs = readFileSync(new URL('dist/atoms/button/button.mjs', root), 'utf8')
    expect(mjs.trimStart().slice(0, 14)).not.toMatch(/use client/)
  })
})
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run test/build.test.ts -w @accentio/excelsior`
Expected: FAIL, `npm run build` is not defined.

- [ ] **Step 3: Write the shell component**

`packages/excelsior/src/atoms/button/button.tsx`:

```tsx
export interface ButtonProps extends React.ComponentProps<'div'> {}

export function Button(props: ButtonProps) {
  return <div data-slot="button" {...props} />
}
```

- [ ] **Step 4: Wire bunchee and the exports map**

Add to `packages/excelsior/package.json`:

```jsonc
{
  "scripts": {
    "build": "bunchee && node scripts/copy-styles.mjs",
    "test": "vitest run"
  },
  "exports": {
    "./package.json": "./package.json",
    "./theme.css": "./styles/theme.css",
    "./styles.css": "./styles/styles.css",
    "./button": {
      "types": "./dist/atoms/button/button.d.mts",
      "import": "./dist/atoms/button/button.mjs",
      "require": "./dist/atoms/button/button.js"
    }
  },
  "devDependencies": {
    "bunchee": "^7.0.1",
    "vitest": "^2.1.0"
  }
}
```

`packages/excelsior/scripts/copy-styles.mjs`:

```js
import { cpSync } from 'node:fs'

// styles/ is published verbatim next to dist/. theme.css opens with
// @source "../dist/**/*.{js,mjs}", so this relative pair is load-bearing.
cpSync(new URL('../styles/', import.meta.url), new URL('../styles/', import.meta.url), {
  recursive: true,
})
console.log('styles/ is published as-is; nothing to copy')
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npm install && npx vitest run test/build.test.ts -w @accentio/excelsior`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add packages/excelsior
git commit -m "feat(build): compile with bunchee and publish the shell button subpath"
```

---

### Task 6: The guard runner and the eleven output assertions

Every packaging failure the spec names exits 0 with no warning. Only an assertion over the built output catches them. Each guard ships with a fixture it must fail against.

**Files:**
- Create: `packages/excelsior/scripts/guards/run-all.mjs`
- Create: `packages/excelsior/scripts/guards/01-directives.mjs` through `11-vendored-variants.mjs`
- Create: `fixtures/bad/01-directives/` through `fixtures/bad/11-vendored-variants/`
- Test: `packages/excelsior/test/guards.test.ts`

**Interfaces:**
- Consumes: `dist/` from Task 5.
- Produces: `npm run guards`, which every later task runs before committing.

- [ ] **Step 1: Write the failing test**

`packages/excelsior/test/guards.test.ts`:

```ts
import { execFileSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const root = new URL('../', import.meta.url)
const guardsDir = new URL('scripts/guards/', root)
const guards = readdirSync(guardsDir).filter((f) => /^\d\d-/.test(f)).sort()

describe('packaging guards', () => {
  it('ships eleven guards', () => {
    expect(guards).toHaveLength(11)
  })

  it.each(guards)('%s passes against dist/', (guard) => {
    expect(() =>
      execFileSync('node', [`scripts/guards/${guard}`, 'dist'], { cwd: root.pathname, shell: true }),
    ).not.toThrow()
  })

  it.each(guards)('%s fails against its bad fixture', (guard) => {
    const name = guard.replace(/\.mjs$/, '')
    expect(() =>
      execFileSync('node', [`scripts/guards/${guard}`, `../../fixtures/bad/${name}`], {
        cwd: root.pathname,
        shell: true,
        stdio: 'pipe',
      }),
    ).toThrow()
  })
})
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run test/guards.test.ts -w @accentio/excelsior`
Expected: FAIL, `scripts/guards/` does not exist.

- [ ] **Step 3: Write the runner**

`packages/excelsior/scripts/guards/run-all.mjs`:

```js
import { execFileSync } from 'node:child_process'
import { readdirSync } from 'node:fs'

const guards = readdirSync(new URL('.', import.meta.url))
  .filter((f) => /^\d\d-.*\.mjs$/.test(f))
  .sort()

let failed = 0

for (const guard of guards) {
  const name = guard.replace(/\.mjs$/, '')
  try {
    execFileSync('node', [`scripts/guards/${guard}`, 'dist'], { stdio: 'pipe' })
    console.log(`ok    ${name} against dist`)
  } catch {
    console.error(`FAIL  ${name} against dist`)
    failed++
  }
  try {
    execFileSync('node', [`scripts/guards/${guard}`, `../../fixtures/bad/${name}`], { stdio: 'pipe' })
    console.error(`FAIL  ${name} passed against its bad fixture, so it does not work`)
    failed++
  } catch {
    console.log(`ok    ${name} fails against its bad fixture`)
  }
}

process.exit(failed ? 1 : 0)
```

- [ ] **Step 4: Write guard 1, directives**

`packages/excelsior/scripts/guards/01-directives.mjs`:

```js
import { readFileSync, existsSync } from 'node:fs'

const target = process.argv[2]

// Spec §3.1: five seeded atoms plus scaffold and gpu carry the directive.
// Button, Badge, Input, Material, Avatar and Icon must not, so they stay
// usable as Server Components.
const MUST = ['checkbox', 'label', 'radio-group', 'switch', 'tooltip']
const MUST_NOT = ['button', 'badge', 'input', 'material', 'avatar', 'icon']

const hasDirective = (file) => {
  if (!existsSync(file)) return null
  const head = readFileSync(file, 'utf8').trimStart().split('\n').slice(0, 2).join('\n')
  // In CJS the directive is the SECOND prologue line, after "use strict".
  return /^\s*(['"])use client\1/m.test(head)
}

const errors = []

for (const name of MUST) {
  for (const ext of ['mjs', 'js']) {
    const file = `${target}/atoms/${name}/${name}.${ext}`
    const got = hasDirective(file)
    if (got === null) continue
    if (!got) errors.push(`${file} is missing 'use client'`)
  }
}

for (const name of MUST_NOT) {
  for (const ext of ['mjs', 'js']) {
    const file = `${target}/atoms/${name}/${name}.${ext}`
    if (hasDirective(file) === true) errors.push(`${file} must not carry 'use client'`)
  }
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
```

Its fixture, `fixtures/bad/01-directives/atoms/button/button.mjs`:

```js
'use client'
export function Button() {}
```

- [ ] **Step 5: Write guards 2 through 11**

Each follows the same shape: read `process.argv[2]`, collect errors, exit 1 with a message. Write them one file each.

| File | Asserts |
|---|---|
| `02-library-utility.mjs` | the built consumer CSS at `fixtures/consumer-flat/dist/app.css` contains a utility that appears in no consumer source |
| `03-layered-tokens.mjs` | every Excelsior custom property in the built consumer CSS sits inside `@layer theme` or `@layer base`, never a bare `:root` |
| `04-source-survives.mjs` | `styles/theme.css` in the packed tarball still opens with `@source "../dist/**/*.{js,mjs}"` |
| `05-no-css-imports.mjs` | no `dist/**/*.{mjs,js}` contains `__insertCSS` and no `src/**/*.tsx` matches `import ".*\.css"` |
| `06-atom-isolation.mjs` | nothing reachable from an atom entry mentions `dockview` or `vgpu` |
| `07-types-isolation.mjs` | no atom `.d.mts` or `.d.ts` mentions `dockview` or `vgpu` |
| `08-single-base-ui.mjs` | `npm ls @base-ui/react --json` in `fixtures/consumer-flat` resolves exactly one copy |
| `09-no-literal-colour.mjs` | no `src/**/*.tsx` contains a hex literal, a named colour, or a `bg-[#…]` arbitrary value; `styles/tokens/*.css` is the only place hex is legal |
| `10-no-imports-field.mjs` | the packed `package.json` has no `imports` key and `dist/` contains no `#` specifier |
| `11-vendored-variants.mjs` | the built consumer CSS contains `:where([data-checked]` and no bare `&[data-checked]` for the seeded atoms |

Guard 9, as the pattern for the rest:

```js
import { readFileSync } from 'node:fs'
import { globSync } from 'node:fs'

const target = process.argv[2]
const HEX = /#[0-9a-fA-F]{3,8}\b/
const ARBITRARY = /(?:bg|text|border|ring|fill|stroke)-\[#[0-9a-fA-F]{3,8}\]/

const errors = []

for (const file of globSync(`${target}/**/*.{tsx,ts,mjs,js}`)) {
  const src = readFileSync(file, 'utf8')
  if (HEX.test(src)) errors.push(`${file} contains a hex colour literal`)
  if (ARBITRARY.test(src)) errors.push(`${file} contains an arbitrary colour value`)
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
```

- [ ] **Step 6: Add the script and run the test**

Add to `packages/excelsior/package.json` scripts: `"guards": "node scripts/guards/run-all.mjs"`.

Run: `npm run build -w @accentio/excelsior && npx vitest run test/guards.test.ts -w @accentio/excelsior`
Expected: PASS, 23 cases green.

- [ ] **Step 7: Commit**

```bash
git add packages/excelsior/scripts fixtures/bad packages/excelsior/test/guards.test.ts
git commit -m "feat(ci): add the eleven packaging guards with their failing fixtures"
```

---

### Task 7: The install matrix

A source alias proves nothing about a published tarball. Every fixture installs the same packed artifact.

**Files:**
- Create: `fixtures/consumer-flat/`, `fixtures/consumer-symlink/`, `fixtures/consumer-hoisted/`
- Create: `packages/excelsior/scripts/pack-and-install.mjs`
- Test: `packages/excelsior/test/install-matrix.test.ts`

**Interfaces:**
- Consumes: `npm pack` output from Task 5.
- Produces: `fixtures/consumer-flat/dist/app.css`, which guards 2, 3 and 11 read.

- [ ] **Step 1: Write the failing test**

`packages/excelsior/test/install-matrix.test.ts`:

```ts
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'

const repo = new URL('../../../', import.meta.url).pathname
const LAYOUTS = ['flat', 'symlink', 'hoisted']

beforeAll(() => {
  execFileSync('node', ['packages/excelsior/scripts/pack-and-install.mjs'], {
    cwd: repo, stdio: 'inherit', shell: true,
  })
}, 300_000)

describe.each(LAYOUTS)('the %s layout', (layout) => {
  it('emits a library-only utility into the built CSS', () => {
    const css = readFileSync(`${repo}/fixtures/consumer-${layout}/dist/app.css`, 'utf8')
    // bg-primary appears in no consumer source; only the packaged Button uses it.
    expect(css).toMatch(/\.bg-primary\s*\{/)
  })

  it('keeps the tokens inside a layer', () => {
    const css = readFileSync(`${repo}/fixtures/consumer-${layout}/dist/app.css`, 'utf8')
    const bare = css.match(/^:root\s*\{/m)
    expect(bare).toBeNull()
  })
})
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run test/install-matrix.test.ts -w @accentio/excelsior`
Expected: FAIL, `pack-and-install.mjs` does not exist.

- [ ] **Step 3: Write each fixture consumer**

`fixtures/consumer-flat/package.json`:

```json
{
  "name": "consumer-flat",
  "private": true,
  "type": "module",
  "scripts": { "build": "tailwindcss -i src/app.css -o dist/app.css" },
  "devDependencies": {
    "@tailwindcss/cli": "^4.3.1",
    "tailwindcss": "^4.3.1",
    "react": "^19",
    "react-dom": "^19",
    "@base-ui/react": "^1.8.0"
  }
}
```

`fixtures/consumer-flat/src/app.css`:

```css
@import "tailwindcss";
@import "@accentio/excelsior/theme.css";
@import "@accentio/excelsior/styles.css";
```

`fixtures/consumer-flat/src/app.tsx`:

```tsx
import { Button } from '@accentio/excelsior/button'

export function App() {
  return <Button>hola</Button>
}
```

Copy the same three files into `consumer-symlink` and `consumer-hoisted`, changing only the package name.

- [ ] **Step 4: Write the pack-and-install script**

`packages/excelsior/scripts/pack-and-install.mjs`:

```js
import { execFileSync } from 'node:child_process'
import { mkdirSync, renameSync, existsSync, rmSync } from 'node:fs'

const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, stdio: 'inherit', shell: true })

run('npm', ['run', 'build'], 'packages/excelsior')
const tarball = execFileSync('npm', ['pack', '--pack-destination', '../..'], {
  cwd: 'packages/excelsior', encoding: 'utf8', shell: true,
}).trim().split('\n').pop()

// flat: the package sits in the fixture's own node_modules
run('npm', ['install', '--no-save', `../../${tarball}`], 'fixtures/consumer-flat')
run('npm', ['run', 'build'], 'fixtures/consumer-flat')

// symlink: install, then replace the directory with a junction to a sibling
run('npm', ['install', '--no-save', `../../${tarball}`], 'fixtures/consumer-symlink')
run('npm', ['run', 'build'], 'fixtures/consumer-symlink')

// hoisted: move the package up one level, which is the layout that silently
// produced zero utilities when the @source lived in the consumer's CSS
run('npm', ['install', '--no-save', `../../${tarball}`], 'fixtures/consumer-hoisted')
const from = 'fixtures/consumer-hoisted/node_modules/@accentio'
const to = 'fixtures/node_modules/@accentio'
if (existsSync(to)) rmSync(to, { recursive: true, force: true })
mkdirSync('fixtures/node_modules', { recursive: true })
renameSync(from, to)
run('npm', ['run', 'build'], 'fixtures/consumer-hoisted')
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run test/install-matrix.test.ts -w @accentio/excelsior`
Expected: PASS, six cases green. If the hoisted layout emits no `.bg-primary`, the `@source` in `theme.css` is wrong. Fix `theme.css`, not the fixture.

- [ ] **Step 6: Commit**

```bash
git add fixtures packages/excelsior/scripts/pack-and-install.mjs packages/excelsior/test/install-matrix.test.ts
git commit -m "test(packaging): install the packed tarball across three node_modules layouts"
```

---

### Task 8: ExcelsiorProvider

**Files:**
- Create: `packages/excelsior/src/atoms/provider/provider.tsx`
- Modify: `packages/excelsior/package.json` (add the `./provider` subpath)
- Test: `packages/excelsior/test/provider.test.tsx`

**Interfaces:**
- Consumes: nothing.
- Produces: `useExcelsior(): { portalContainer: HTMLElement | null }`, which the Tooltip of a later plan reads. `ExcelsiorProvider` accepts `{ theme?: 'light' | 'dark', tokens?: Record<string, string>, portalContainer?: HTMLElement | null, children }`.

- [ ] **Step 1: Write the failing test**

`packages/excelsior/test/provider.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ExcelsiorProvider, useExcelsior } from '../src/atoms/provider/provider'

function Probe() {
  const { portalContainer } = useExcelsior()
  return <span data-testid="probe">{portalContainer ? 'scoped' : 'body'}</span>
}

describe('ExcelsiorProvider', () => {
  it('works with no provider mounted', () => {
    render(<Probe />)
    expect(screen.getByTestId('probe')).toHaveTextContent('body')
  })

  it('applies the theme class to its own element', () => {
    const { container } = render(
      <ExcelsiorProvider theme="dark"><span /></ExcelsiorProvider>,
    )
    expect(container.firstElementChild).toHaveClass('dark')
  })

  it('writes token overrides as inline custom properties', () => {
    const { container } = render(
      <ExcelsiorProvider tokens={{ primary: '#D81926' }}><span /></ExcelsiorProvider>,
    )
    const el = container.firstElementChild as HTMLElement
    expect(el.style.getPropertyValue('--primary')).toBe('#D81926')
  })

  it('defaults the portal container to its own element when tokens are set', () => {
    render(
      <ExcelsiorProvider tokens={{ primary: '#D81926' }}><Probe /></ExcelsiorProvider>,
    )
    expect(screen.getByTestId('probe')).toHaveTextContent('scoped')
  })

  it('leaves the portal container null when no tokens are set', () => {
    render(<ExcelsiorProvider theme="dark"><Probe /></ExcelsiorProvider>)
    expect(screen.getByTestId('probe')).toHaveTextContent('body')
  })
})
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run test/provider.test.tsx -w @accentio/excelsior`
Expected: FAIL, cannot resolve `../src/atoms/provider/provider`.

- [ ] **Step 3: Write the provider**

`packages/excelsior/src/atoms/provider/provider.tsx`:

```tsx
'use client'

import { createContext, useContext, useMemo, useRef, useState, useEffect } from 'react'
import type { CSSProperties, ReactNode } from 'react'

export interface ExcelsiorContextValue {
  /** Where tooltips and popovers portal to. `null` means document.body. */
  portalContainer: HTMLElement | null
}

const ExcelsiorContext = createContext<ExcelsiorContextValue>({ portalContainer: null })

/** Reads the nearest provider. Safe with no provider mounted. */
export function useExcelsior(): ExcelsiorContextValue {
  return useContext(ExcelsiorContext)
}

export interface ExcelsiorProviderProps {
  theme?: 'light' | 'dark'
  /** Token overrides without the leading dashes, e.g. `{ primary: '#D81926' }`. */
  tokens?: Record<string, string>
  /** Overrides the portal target. Defaults to the provider element when `tokens` is set. */
  portalContainer?: HTMLElement | null
  children: ReactNode
}

export function ExcelsiorProvider({
  theme,
  tokens,
  portalContainer,
  children,
}: ExcelsiorProviderProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [element, setElement] = useState<HTMLElement | null>(null)

  useEffect(() => setElement(ref.current), [])

  const style = useMemo<CSSProperties | undefined>(() => {
    if (!tokens) return undefined
    return Object.fromEntries(
      Object.entries(tokens).map(([k, v]) => [`--${k}`, v]),
    ) as CSSProperties
  }, [tokens])

  // A portal escaping a retinted subtree is the one way an optional provider
  // breaks, so retinting defaults the portal target to this element.
  const resolved = portalContainer !== undefined ? portalContainer : tokens ? element : null

  const value = useMemo<ExcelsiorContextValue>(
    () => ({ portalContainer: resolved }),
    [resolved],
  )

  return (
    <ExcelsiorContext.Provider value={value}>
      <div ref={ref} className={theme} style={style} data-slot="excelsior-provider">
        {children}
      </div>
    </ExcelsiorContext.Provider>
  )
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run test/provider.test.tsx -w @accentio/excelsior`
Expected: PASS, five cases green.

- [ ] **Step 5: Add the subpath and rebuild**

Add to `exports`:

```jsonc
"./provider": {
  "types": "./dist/atoms/provider/provider.d.mts",
  "import": "./dist/atoms/provider/provider.mjs",
  "require": "./dist/atoms/provider/provider.js"
}
```

Run: `npm run build -w @accentio/excelsior && npm run guards -w @accentio/excelsior`
Expected: build succeeds and all eleven guards report ok in both directions.

- [ ] **Step 6: Commit**

```bash
git add packages/excelsior
git commit -m "feat(provider): add the optional provider with theme, tokens and portal container"
```

---

### Task 9: Button, seeded from base-nova

**Files:**
- Modify: `packages/excelsior/src/atoms/button/button.tsx` (replace the shell)
- Test: `packages/excelsior/test/button.test.tsx`

**Interfaces:**
- Consumes: the tokens from Tasks 2 and 3.
- Produces: `Button` and `buttonVariants` from `@accentio/excelsior/button`. `ButtonProps` extends `React.ComponentProps<typeof BaseButton>` and `VariantProps<typeof buttonVariants>`.

- [ ] **Step 1: Fetch the seed**

```bash
curl -s https://ui.shadcn.com/r/styles/base-nova/button.json \
  | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(JSON.parse(s).files[0].content))"
```

Keep the output. The class strings are copied verbatim except for the token names.

- [ ] **Step 2: Write the failing test**

`packages/excelsior/test/button.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'
import { Button, buttonVariants } from '../src/atoms/button/button'

describe('Button', () => {
  it('maps every variant to a distinct class string', () => {
    const seen = new Set<string>()
    for (const variant of ['default', 'destructive', 'outline', 'ghost'] as const) {
      const cls = buttonVariants({ variant })
      expect(cls).toBeTruthy()
      expect(seen.has(cls)).toBe(false)
      seen.add(cls)
    }
  })

  it('lets className win over the variant class', () => {
    render(<Button className="bg-destructive">x</Button>)
    const cls = screen.getByRole('button').className
    expect(cls).toContain('bg-destructive')
    expect(cls).not.toContain('bg-primary')
  })

  it('forwards ref to the underlying button', () => {
    const ref = createRef<HTMLButtonElement>()
    render(<Button ref={ref}>x</Button>)
    expect(ref.current).toBeInstanceOf(HTMLButtonElement)
  })

  it('keeps the focus ring classes', () => {
    render(<Button>x</Button>)
    expect(screen.getByRole('button').className).toMatch(/focus-visible:ring/)
  })

  it('carries data-slot', () => {
    render(<Button>x</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('data-slot', 'button')
  })
})
```

- [ ] **Step 3: Run it to verify it fails**

Run: `npx vitest run test/button.test.tsx -w @accentio/excelsior`
Expected: FAIL, `buttonVariants` is not exported.

- [ ] **Step 4: Write the component**

`packages/excelsior/src/atoms/button/button.tsx`. No `'use client'`: Button must stay a Server Component.

```tsx
import { Button as BaseButton } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'

export const buttonVariants = cva(
  // base-nova base string, copied verbatim from the built registry JSON
  'group/button inline-flex shrink-0 items-center justify-center gap-1.5 ' +
    'whitespace-nowrap rounded-lg border border-transparent bg-clip-padding ' +
    'text-sm font-medium transition-all outline-none select-none ' +
    'focus-visible:ring-3 focus-visible:ring-ring/50 ' +
    'disabled:pointer-events-none disabled:opacity-50 ' +
    'data-disabled:pointer-events-none data-disabled:opacity-50 ' +
    '[&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:not-data-disabled:bg-primary/80',
        destructive: 'bg-destructive/10 text-destructive hover:not-data-disabled:bg-destructive/15',
        outline: 'border-border bg-background hover:not-data-disabled:bg-muted',
        ghost: 'hover:not-data-disabled:bg-muted',
      },
      size: {
        default: 'h-8 px-2.5',
        sm: 'h-7 gap-1 px-2 text-xs',
        lg: 'h-9 px-3.5',
        icon: 'size-8',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

export interface ButtonProps
  extends React.ComponentProps<typeof BaseButton>,
    VariantProps<typeof buttonVariants> {}

/**
 * Excelsior Button.
 *
 * `type="submit"` must be set explicitly inside a form: Base UI's Button does
 * not inherit the native default. Never render a link through it, because it
 * enforces `role="button"`; style an `<a>` instead.
 */
export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <BaseButton
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run test/button.test.tsx -w @accentio/excelsior`
Expected: PASS, five cases green.

- [ ] **Step 6: Run the guards**

Run: `npm run build -w @accentio/excelsior && npm run guards -w @accentio/excelsior`
Expected: all eleven ok in both directions. Guard 1 confirms Button carries no directive.

- [ ] **Step 7: Commit**

```bash
git add packages/excelsior/src/atoms/button packages/excelsior/test/button.test.tsx
git commit -m "feat(button): seed the button from base-nova and re-tokenise it"
```

---

### Task 10: Badge

The site's Badge takes a free-form `color` string and writes it into an inline style, which guard 9 forbids. It becomes a `tone` variant over semantic tokens.

**Files:**
- Create: `packages/excelsior/src/atoms/badge/badge.tsx`
- Modify: `packages/excelsior/package.json` (add `./badge`)
- Test: `packages/excelsior/test/badge.test.tsx`

**Interfaces:**
- Consumes: the tokens from Tasks 2 and 3.
- Produces: `Badge` and `badgeVariants` from `@accentio/excelsior/badge`. `BadgeProps` takes `variant?: 'outline' | 'solid' | 'soft'` and `tone?: 'brand' | 'energy' | 'tech' | 'creativity' | 'neutral'`.

- [ ] **Step 1: Write the failing test**

`packages/excelsior/test/badge.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Badge, badgeVariants } from '../src/atoms/badge/badge'

describe('Badge', () => {
  it('renders a span with data-slot', () => {
    render(<Badge>nuevo</Badge>)
    const el = screen.getByText('nuevo')
    expect(el.tagName).toBe('SPAN')
    expect(el).toHaveAttribute('data-slot', 'badge')
  })

  it('maps every tone to a distinct class string', () => {
    const seen = new Set<string>()
    for (const tone of ['brand', 'energy', 'tech', 'creativity', 'neutral'] as const) {
      const cls = badgeVariants({ tone })
      expect(seen.has(cls)).toBe(false)
      seen.add(cls)
    }
  })

  it('writes no inline style', () => {
    render(<Badge tone="brand">x</Badge>)
    expect(screen.getByText('x').getAttribute('style')).toBeNull()
  })

  it('lets className win', () => {
    render(<Badge className="text-destructive">x</Badge>)
    expect(screen.getByText('x').className).toContain('text-destructive')
  })
})
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run test/badge.test.tsx -w @accentio/excelsior`
Expected: FAIL, cannot resolve `../src/atoms/badge/badge`.

- [ ] **Step 3: Write the component**

`packages/excelsior/src/atoms/badge/badge.tsx`:

```tsx
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'

export const badgeVariants = cva(
  'inline-flex items-center justify-center gap-1 rounded-full border ' +
    'px-2 py-0.5 text-xs font-medium whitespace-nowrap w-fit shrink-0 ' +
    '[&_svg]:pointer-events-none [&_svg]:size-3',
  {
    variants: {
      variant: {
        outline: 'bg-transparent',
        solid: 'border-transparent',
        soft: 'border-transparent',
      },
      tone: {
        brand: 'text-primary border-primary',
        energy: 'text-destructive border-destructive',
        tech: 'text-chart-2 border-chart-2',
        creativity: 'text-chart-3 border-chart-3',
        neutral: 'text-muted-foreground border-border',
      },
    },
    compoundVariants: [
      { variant: 'solid', tone: 'brand', class: 'bg-primary text-primary-foreground' },
      { variant: 'solid', tone: 'energy', class: 'bg-destructive text-background' },
      { variant: 'solid', tone: 'tech', class: 'bg-chart-2 text-background' },
      { variant: 'solid', tone: 'creativity', class: 'bg-chart-3 text-background' },
      { variant: 'solid', tone: 'neutral', class: 'bg-muted text-foreground' },
      { variant: 'soft', tone: 'brand', class: 'bg-primary/10' },
      { variant: 'soft', tone: 'energy', class: 'bg-destructive/10' },
      { variant: 'soft', tone: 'tech', class: 'bg-chart-2/10' },
      { variant: 'soft', tone: 'creativity', class: 'bg-chart-3/10' },
      { variant: 'soft', tone: 'neutral', class: 'bg-muted' },
    ],
    defaultVariants: { variant: 'outline', tone: 'brand' },
  },
)

export interface BadgeProps
  extends React.ComponentProps<'span'>,
    VariantProps<typeof badgeVariants> {}

/**
 * Excelsior Badge. The former free-form `color` prop is gone: tone resolves
 * through semantic tokens so nothing writes a literal colour.
 */
export function Badge({ className, variant, tone, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant, tone }), className)}
      {...props}
    />
  )
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run test/badge.test.tsx -w @accentio/excelsior`
Expected: PASS, four cases green.

- [ ] **Step 5: Add the subpath, build, guard**

Add `./badge` to `exports` in the shape of `./button`.

Run: `npm run build -w @accentio/excelsior && npm run guards -w @accentio/excelsior`
Expected: all green, guard 9 confirms no literal colour.

- [ ] **Step 6: Commit**

```bash
git add packages/excelsior
git commit -m "feat(badge): replace the free-form colour prop with semantic tones"
```

---

### Task 11: Material utilities, Material, Avatar and Icon

Material ships as Tailwind utilities first and a component second. Dash already proves the shape: its materials are `.bg-popover-topaz` and `.bg-topaz-6dp` with a `backdrop-filter`, consumed inside a `cva` string as `variant: { default: "bg-popover-topaz text-popover-foreground" }`. A `<Material>` element cannot go inside a `cva` variant; a class can. The component stays because the site uses it in nine places, but the utility is the primitive.

Avatar and Icon are inherited. Their CSS moves into the copied stylesheet, and their `import './x.css'` lines are deleted, not ported.

**Files:**
- Create: `packages/excelsior/src/atoms/material/material.tsx`, `src/atoms/avatar/avatar.tsx`, `src/atoms/icon/icon.tsx`
- Modify: `packages/excelsior/styles/theme.css` (add the `@utility` blocks)
- Create: `packages/excelsior/styles/components.css`
- Modify: `packages/excelsior/styles/styles.css` (import `components.css`)
- Modify: `packages/excelsior/package.json` (add `./material`, `./avatar`, `./icon`)
- Test: `packages/excelsior/test/material.test.tsx`, `test/avatar.test.tsx`, `test/icon.test.tsx`

**Interfaces:**
- Consumes: the tokens from Task 2 and `theme.css` from Task 3.
- Produces: the `bg-<kind>-<n>dp` utilities; `Material` with `kind?: 'topaz' | 'crystal' | 'metal'` and `elevation?: 0 | 1 | 2 | 3 | 4 | 6 | 8 | 12 | 16 | 24`; `Avatar` with `size?: number`; `Icon` with `name: string` and `size?: number`.

- [ ] **Step 1: Write the failing tests**

`packages/excelsior/test/material.test.tsx`:

```tsx
import { readFileSync } from 'node:fs'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Material } from '../src/atoms/material/material'

const theme = readFileSync(new URL('../styles/theme.css', import.meta.url), 'utf8')

describe('the material utilities', () => {
  it.each(['topaz', 'crystal', 'metal'])('declares a %s utility per elevation', (kind) => {
    for (const dp of [0, 1, 2, 3, 4, 6, 8, 12, 16, 24]) {
      expect(theme).toMatch(new RegExp(`@utility bg-${kind}-${dp}dp\\s*\\{`))
    }
  })

  it('gives topaz its blur, because that is what makes it frosted', () => {
    const block = theme.match(/@utility bg-topaz-6dp\s*\{[\s\S]*?\n\}/)?.[0] ?? ''
    expect(block).toMatch(/backdrop-filter:\s*blur\(/)
  })

  it('leaves metal opaque, with no blur', () => {
    const block = theme.match(/@utility bg-metal-6dp\s*\{[\s\S]*?\n\}/)?.[0] ?? ''
    expect(block).not.toMatch(/backdrop-filter/)
  })
})

describe('Material', () => {
  it('composes the same utility a cva string would use', () => {
    render(<Material kind="crystal" elevation={12}>x</Material>)
    expect(screen.getByText('x').className).toContain('bg-crystal-12dp')
  })

  it('defaults to topaz at elevation 6', () => {
    render(<Material>x</Material>)
    expect(screen.getByText('x').className).toContain('bg-topaz-6dp')
  })

  it('imports no stylesheet from the module', () => {
    const src = readFileSync(
      new URL('../src/atoms/material/material.tsx', import.meta.url), 'utf8',
    )
    expect(src).not.toMatch(/import\s+['"].*\.css['"]/)
  })
})
```

`packages/excelsior/test/icon.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Icon } from '../src/atoms/icon/icon'

describe('Icon', () => {
  it('applies the scoped hook plus the glyph class', () => {
    render(<Icon name="rocket" data-testid="i" />)
    const el = screen.getByTestId('i')
    expect(el.className).toContain('ex-icon')
    expect(el.className).toContain('ex-rocket-icon')
  })

  it('is hidden from assistive technology by default', () => {
    render(<Icon name="rocket" data-testid="i" />)
    expect(screen.getByTestId('i')).toHaveAttribute('aria-hidden', 'true')
  })

  it('takes an accessible name when it carries meaning', () => {
    render(<Icon name="rocket" label="Despegar" data-testid="i" />)
    const el = screen.getByTestId('i')
    expect(el).toHaveAttribute('aria-label', 'Despegar')
    expect(el).not.toHaveAttribute('aria-hidden')
  })

  it('sets the size as a font-size in px', () => {
    render(<Icon name="rocket" size={32} data-testid="i" />)
    expect((screen.getByTestId('i') as HTMLElement).style.fontSize).toBe('32px')
  })
})
```

`packages/excelsior/test/avatar.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Avatar } from '../src/atoms/avatar/avatar'

describe('Avatar', () => {
  it('renders an img with the requested diameter', () => {
    render(<Avatar src="/a.jpg" alt="Ana" size={64} />)
    const el = screen.getByAltText('Ana') as HTMLImageElement
    expect(el.tagName).toBe('IMG')
    expect(el.style.width).toBe('64px')
    expect(el.style.height).toBe('64px')
  })

  it('defaults to 50px', () => {
    render(<Avatar src="/a.jpg" alt="Ana" />)
    expect((screen.getByAltText('Ana') as HTMLImageElement).style.width).toBe('50px')
  })
})
```

- [ ] **Step 2: Run them to verify they fail**

Run: `npx vitest run test/material.test.tsx test/avatar.test.tsx test/icon.test.tsx -w @accentio/excelsior`
Expected: FAIL, no module resolves and `theme.css` declares no utility.

- [ ] **Step 3: Add the material utilities to theme.css**

Thirty blocks, three kinds by ten elevations. The overlay values come from `--ovl-<n>` and the shadows from `--shadow-dp-<n>`, both already ported in Task 2. Topaz blurs, crystal is translucent without blur, metal is opaque.

```css
@utility bg-topaz-0dp {
  background: linear-gradient(var(--ovl-0), var(--ovl-0)), var(--mat-blue);
  backdrop-filter: blur(var(--topaz-blur));
  box-shadow: var(--shadow-dp-0);
}
@utility bg-topaz-6dp {
  background: linear-gradient(var(--ovl-6), var(--ovl-6)), var(--mat-blue);
  backdrop-filter: blur(var(--topaz-blur));
  box-shadow: var(--shadow-dp-6);
}
/* … the remaining eight topaz elevations … */

@utility bg-crystal-6dp {
  background: linear-gradient(var(--ovl-6), var(--ovl-6)), var(--mat-blue);
  opacity: var(--crystal-base-opacity);
  box-shadow: var(--shadow-dp-6);
}
/* … the remaining nine crystal elevations … */

@utility bg-metal-6dp {
  background: linear-gradient(var(--ovl-6), var(--ovl-6)), var(--mat-dark);
  box-shadow: var(--shadow-dp-6);
}
/* … the remaining nine metal elevations … */
```

- [ ] **Step 4: Move the remaining CSS**

Copy the `avatar.css` body from the site repo into `packages/excelsior/styles/components.css`. The old `material.css` is not ported: Step 3 replaced it. Add to `styles/styles.css`:

```css
@import "./components.css";
```

- [ ] **Step 5: Write the three components**

`packages/excelsior/src/atoms/material/material.tsx`, with no CSS import and no directive. It composes the same class a `cva` string would use, which is the point.

```tsx
import { cn } from 'cn'

export type MaterialKind = 'topaz' | 'crystal' | 'metal'
export type MaterialElevation = 0 | 1 | 2 | 3 | 4 | 6 | 8 | 12 | 16 | 24

export interface MaterialProps extends React.ComponentProps<'div'> {
  /** topaz is frosted, crystal is translucent, metal is opaque. */
  kind?: MaterialKind
  /** Elevation in dp, driving the overlay and shadow tables. */
  elevation?: MaterialElevation
}

/**
 * Convenience wrapper over the material utilities. The utility is the
 * primitive: `bg-topaz-6dp` composes inside a cva variant, an element does not.
 * Reach for the class directly when building a component; reach for this when
 * you just need a surface.
 */
export function Material({
  kind = 'topaz',
  elevation = 6,
  className,
  ...props
}: MaterialProps) {
  return (
    <div
      data-slot="material"
      className={cn(`bg-${kind}-${elevation}dp`, className)}
      {...props}
    />
  )
}
```

`packages/excelsior/src/atoms/icon/icon.tsx`:

```tsx
import { cn } from 'cn'

export interface IconProps extends React.ComponentProps<'i'> {
  /** Glyph name without the `ex-` and `-icon` affixes, e.g. "rocket". */
  name: string
  /** Rendered size in px, applied as font-size. Defaults to 20. */
  size?: number
  /**
   * Accessible name. Omit for decorative icons, which are hidden from
   * assistive technology. English default, per-instance override.
   */
  label?: string
}

export function Icon({ name, size = 20, label, className, style, ...props }: IconProps) {
  return (
    <i
      data-slot="icon"
      className={cn('ex-icon', `ex-${name}-icon`, className)}
      style={{ fontSize: size, ...style }}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
      {...props}
    />
  )
}
```

`packages/excelsior/src/atoms/avatar/avatar.tsx`:

```tsx
import { cn } from 'cn'

export interface AvatarProps extends React.ComponentProps<'img'> {
  /** Diameter in px. Defaults to 50. */
  size?: number
}

export function Avatar({ size = 50, className, style, ...props }: AvatarProps) {
  return (
    <img
      data-slot="avatar"
      className={cn('ex-avatar', className)}
      style={{ width: size, height: size, ...style }}
      {...props}
    />
  )
}
```

- [ ] **Step 6: Run the tests to verify they pass**

Run: `npx vitest run test/material.test.tsx test/avatar.test.tsx test/icon.test.tsx -w @accentio/excelsior`
Expected: PASS, fourteen cases green.

- [ ] **Step 7: Add the subpaths, build, guard**

Add `./material`, `./avatar` and `./icon` to `exports`.

Run: `npm run build -w @accentio/excelsior && npm run guards -w @accentio/excelsior`
Expected: all green. Guard 5 confirms no `.tsx` imports a `.css`.

- [ ] **Step 8: Commit**

```bash
git add packages/excelsior
git commit -m "feat(material,avatar,icon): ship materials as utilities and migrate the inherited components"
```

---

### Task 12: Card

Card is seeded, not inherited. The `Card` living in Dash today is a two-prop sketch nobody uses; what Dash actually consumes is shadcn's compound Card. Excelsior ships the compound.

**Files:**
- Create: `packages/excelsior/src/molecules/card/card.tsx`
- Modify: `packages/excelsior/package.json` (add `./card`)
- Test: `packages/excelsior/test/card.test.tsx`

**Interfaces:**
- Consumes: the tokens from Tasks 2 and 3.
- Produces: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent` and `CardFooter` from `@accentio/excelsior/card`. Every one takes `React.ComponentProps<'div'>`.

- [ ] **Step 1: Fetch the seed**

```bash
curl -s https://ui.shadcn.com/r/styles/base-nova/card.json \
  | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(JSON.parse(s).files[0].content))"
```

The built content still carries a `cn-font-heading` class, which is one of four `cn-*` names that survive expansion and resolve only inside shadcn's own site. Delete it during the copy.

- [ ] **Step 2: Write the failing test**

`packages/excelsior/test/card.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle,
} from '../src/molecules/card/card'

describe('Card', () => {
  it('renders every part with its data-slot', () => {
    render(
      <Card data-testid="card">
        <CardHeader data-testid="header">
          <CardTitle data-testid="title">Título</CardTitle>
          <CardDescription data-testid="desc">Descripción</CardDescription>
          <CardAction data-testid="action">x</CardAction>
        </CardHeader>
        <CardContent data-testid="content">Cuerpo</CardContent>
        <CardFooter data-testid="footer">Pie</CardFooter>
      </Card>,
    )
    for (const [id, slot] of [
      ['card', 'card'], ['header', 'card-header'], ['title', 'card-title'],
      ['desc', 'card-description'], ['action', 'card-action'],
      ['content', 'card-content'], ['footer', 'card-footer'],
    ] as const) {
      expect(screen.getByTestId(id)).toHaveAttribute('data-slot', slot)
    }
  })

  it('reads the surface from semantic tokens', () => {
    render(<Card data-testid="card">x</Card>)
    const cls = screen.getByTestId('card').className
    expect(cls).toContain('bg-card')
    expect(cls).toContain('text-card-foreground')
  })

  it('carries no cn-* class from the registry', () => {
    render(<Card data-testid="card"><CardTitle data-testid="t">t</CardTitle></Card>)
    expect(screen.getByTestId('card').className).not.toMatch(/\bcn-/)
    expect(screen.getByTestId('t').className).not.toMatch(/\bcn-/)
  })

  it('lets className win on every part', () => {
    render(<Card data-testid="card" className="bg-muted">x</Card>)
    const cls = screen.getByTestId('card').className
    expect(cls).toContain('bg-muted')
    expect(cls).not.toContain('bg-card')
  })
})
```

- [ ] **Step 3: Run it to verify it fails**

Run: `npx vitest run test/card.test.tsx -w @accentio/excelsior`
Expected: FAIL, cannot resolve `../src/molecules/card/card`.

- [ ] **Step 4: Write the component**

`packages/excelsior/src/molecules/card/card.tsx`. No directive: Card is presentational and stays a Server Component.

```tsx
import { cn } from 'cn'

export function Card({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card"
      className={cn(
        'bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm',
        className,
      )}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        '@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start ' +
          'gap-2 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6',
        className,
      )}
      {...props}
    />
  )
}

export function CardTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div data-slot="card-title" className={cn('leading-none font-semibold', className)} {...props} />
  )
}

export function CardDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-description"
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
  )
}

export function CardAction({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-action"
      className={cn('col-start-2 row-span-2 row-start-1 self-start justify-self-end', className)}
      {...props}
    />
  )
}

export function CardContent({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-content" className={cn('px-6', className)} {...props} />
}

export function CardFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-footer"
      className={cn('flex items-center px-6 [.border-t]:pt-6', className)}
      {...props}
    />
  )
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run test/card.test.tsx -w @accentio/excelsior`
Expected: PASS, four cases green.

- [ ] **Step 6: Add the subpath, build, guard**

Add `./card` to `exports`, pointing at `dist/molecules/card/card`.

Run: `npm run build -w @accentio/excelsior && npm run guards -w @accentio/excelsior`
Expected: all green.

- [ ] **Step 7: Commit**

```bash
git add packages/excelsior
git commit -m "feat(card): seed the compound card from base-nova"
```

---

### Task 13: The lab page

One page showing every component built so far, in every variant, in both themes. This is the surface where the design gets reviewed and tweaked, so it lands before the site consumes the package: a tweak found here costs an edit, the same tweak found after the cutover costs a republish and a reinstall.

**Files:**
- Create: `apps/lab/package.json`, `vite.config.ts`, `index.html`, `tsconfig.json`
- Create: `apps/lab/src/main.tsx`, `src/app.css`, `src/App.tsx`
- Create: `apps/lab/src/specimens/button.tsx`, `badge.tsx`, `card.tsx`, `material.tsx`, `avatar.tsx`, `icon.tsx`
- Test: `apps/lab/tests/lab.spec.ts`

**Interfaces:**
- Consumes: every subpath published so far.
- Produces: a dev server at `npm run dev -w lab`, and a `?theme=dark` parameter the visual suite of a later plan parameterises on.

- [ ] **Step 1: Create the app**

`apps/lab/package.json`:

```json
{
  "name": "lab",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@accentio/excelsior": "*",
    "@base-ui/react": "^1.8.0",
    "react": "^19",
    "react-dom": "^19"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.3.1",
    "@vitejs/plugin-react": "^4.3.0",
    "tailwindcss": "^4.3.1",
    "vite": "^6.0.0"
  }
}
```

`apps/lab/vite.config.ts`. The dedupe block is load-bearing: a workspace symlink otherwise pulls a second React and a second Base UI, and the symptoms read as Excelsior bugs.

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { dedupe: ['react', 'react-dom', '@base-ui/react'] },
})
```

`apps/lab/src/app.css`, exactly the three lines a consumer writes:

```css
@import "tailwindcss";
@import "@accentio/excelsior/theme.css";
@import "@accentio/excelsior/styles.css";
```

- [ ] **Step 2: Write the failing test**

`apps/lab/tests/lab.spec.ts`:

```ts
import { expect, test } from '@playwright/test'

const SPECIMENS = ['button', 'badge', 'card', 'material', 'avatar', 'icon']

test('every specimen section renders', async ({ page }) => {
  await page.goto('/')
  for (const name of SPECIMENS) {
    await expect(page.getByTestId(`specimen-${name}`)).toBeVisible()
  }
})

test('the theme parameter toggles the class on the root element', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).not.toHaveClass(/dark/)
  await page.goto('/?theme=dark')
  await expect(page.locator('html')).toHaveClass(/dark/)
})

test('a library utility actually reaches the page', async ({ page }) => {
  await page.goto('/')
  const bg = await page
    .getByTestId('specimen-button')
    .getByRole('button', { name: 'default' })
    .evaluate((el) => getComputedStyle(el).backgroundColor)
  expect(bg).not.toBe('rgba(0, 0, 0, 0)')
})
```

- [ ] **Step 3: Run it to verify it fails**

Run: `npx playwright test -c apps/lab`
Expected: FAIL, the dev server serves nothing.

- [ ] **Step 4: Write the shell**

`apps/lab/src/App.tsx`. The theme lives on `<html>` and comes from a URL parameter, never from `prefers-color-scheme`, because Excelsior's dark scope is a class.

```tsx
import { useEffect } from 'react'
import { ButtonSpecimen } from './specimens/button'
import { BadgeSpecimen } from './specimens/badge'
import { CardSpecimen } from './specimens/card'
import { MaterialSpecimen } from './specimens/material'
import { AvatarSpecimen } from './specimens/avatar'
import { IconSpecimen } from './specimens/icon'

const SPECIMENS = [
  ['button', ButtonSpecimen],
  ['badge', BadgeSpecimen],
  ['card', CardSpecimen],
  ['material', MaterialSpecimen],
  ['avatar', AvatarSpecimen],
  ['icon', IconSpecimen],
] as const

export function App() {
  const dark = new URLSearchParams(window.location.search).get('theme') === 'dark'

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  return (
    <main className="bg-background text-foreground min-h-screen p-8">
      <header className="mb-10 flex items-baseline justify-between">
        <h1 className="text-2xl font-semibold">Excelsior</h1>
        <a className="text-primary text-sm underline" href={dark ? '/' : '/?theme=dark'}>
          {dark ? 'Ver en claro' : 'Ver en oscuro'}
        </a>
      </header>

      {SPECIMENS.map(([name, Specimen]) => (
        <section key={name} data-testid={`specimen-${name}`} className="mb-12">
          <h2 className="text-muted-foreground mb-4 text-xs tracking-widest uppercase">{name}</h2>
          <Specimen />
        </section>
      ))}
    </main>
  )
}
```

- [ ] **Step 5: Write one specimen per component**

Every variant, every size, every state, side by side. `apps/lab/src/specimens/button.tsx`:

```tsx
import { Button } from '@accentio/excelsior/button'

const VARIANTS = ['default', 'destructive', 'outline', 'ghost'] as const
const SIZES = ['sm', 'default', 'lg'] as const

export function ButtonSpecimen() {
  return (
    <div className="flex flex-col gap-4">
      {SIZES.map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-3">
          {VARIANTS.map((variant) => (
            <Button key={variant} variant={variant} size={size}>{variant}</Button>
          ))}
          <Button variant="default" size={size} disabled>disabled</Button>
        </div>
      ))}
    </div>
  )
}
```

`apps/lab/src/specimens/material.tsx`, which shows both forms because the utility is the primitive and the component is sugar:

```tsx
import { Material } from '@accentio/excelsior/material'

const KINDS = ['topaz', 'crystal', 'metal'] as const
const ELEVATIONS = [0, 1, 2, 4, 6, 8, 12, 16, 24] as const

export function MaterialSpecimen() {
  return (
    <div className="flex flex-col gap-6">
      {KINDS.map((kind) => (
        <div key={kind} className="flex flex-wrap gap-3">
          {ELEVATIONS.map((dp) => (
            <Material key={dp} kind={kind} elevation={dp} className="grid size-24 place-items-center rounded-xl">
              <span className="text-xs">{kind} {dp}</span>
            </Material>
          ))}
        </div>
      ))}
      {/* the same surface reached through the utility, which is what a cva string uses */}
      <div className="bg-topaz-6dp grid h-16 place-items-center rounded-xl text-xs">
        bg-topaz-6dp, la utilidad directa
      </div>
    </div>
  )
}
```

Write `badge.tsx`, `card.tsx`, `avatar.tsx` and `icon.tsx` the same way: every variant and tone for Badge, the full compound for Card, three diameters for Avatar, and a grid of the fourteen glyphs the seeded components need for Icon.

- [ ] **Step 6: Run the test to verify it passes**

Run: `npm install && npx playwright test -c apps/lab`
Expected: PASS, three cases green. If the third fails with a transparent background, the `@source` inside `theme.css` is not reaching `dist`.

- [ ] **Step 7: Look at it**

Run: `npm run dev -w lab`
Open both `http://localhost:5173/` and `http://localhost:5173/?theme=dark`.

This is the review gate. Tweaks to spacing, tone values, elevations and the focus ring happen here, against the token layer, before any consumer installs the package.

- [ ] **Step 8: Commit**

```bash
git add apps/lab
git commit -m "feat(lab): add the specimen page for reviewing every component in both themes"
```

---

### Task 14: Publish and cut the site over

This is the task that turns every packaging guarantee into a fact. It lands as one pull request in the site repository.

**Files (excelsior repo):**
- Modify: `packages/excelsior/package.json` (version stays `1.0.0`)

**Files (site repo):**
- Modify: `package.json`, `.npmrc`
- Modify: `src/app/layout.tsx`, `src/app/globals.css`
- Modify: `src/app/home/view/client/hero-launch.client.tsx`
- Modify: `src/app/home/view/server/sections/s11-clientes.section.tsx`
- Modify: `src/app/home/view/server/sections/s12-contacto.section.tsx`
- Modify: `src/app/home/view/server/sections/s9-proyectos.section.tsx`
- Modify: `src/app/[locale]/company/privacy/page.tsx`
- Delete: `src/excelsior/`

**Interfaces:**
- Consumes: everything above.
- Produces: a site that resolves Excelsior from `node_modules`.

- [ ] **Step 1: Publish**

```bash
npm run build -w @accentio/excelsior
npm run guards -w @accentio/excelsior
npx publint --strict packages/excelsior
npx @arethetypeswrong/cli --pack packages/excelsior
npm publish -w @accentio/excelsior
```

Expected: `publint` and `attw` exit 0, and the publish reports `@accentio/excelsior@1.0.0`.

- [ ] **Step 2: Install it in the site against the packed tarball first**

Ground truth before trusting the registry. A symlink would pull a second React and a second Base UI, and the symptoms look like Excelsior bugs.

```bash
cd <excelsior> && npm pack -w @accentio/excelsior
cd <site> && npm i --no-save ../excelsior/accentio-excelsior-1.0.0.tgz
```

- [ ] **Step 3: Rewrite the five imports**

```tsx
// src/app/home/view/client/hero-launch.client.tsx
import { Button } from '@accentio/excelsior/button'

// src/app/home/view/server/sections/s11-clientes.section.tsx
import { Avatar } from '@accentio/excelsior/avatar'
import { Button } from '@accentio/excelsior/button'
import { Material } from '@accentio/excelsior/material'

// src/app/home/view/server/sections/s12-contacto.section.tsx
import { Button } from '@accentio/excelsior/button'

// src/app/home/view/server/sections/s9-proyectos.section.tsx
import { Badge } from '@accentio/excelsior/badge'

// src/app/[locale]/company/privacy/page.tsx
import { Material } from '@accentio/excelsior/material'
```

- [ ] **Step 4: Rewrite the CSS entry**

Delete the stylesheet import from `src/app/layout.tsx`:

```diff
-import "@/excelsior/styles/excelsior.css";
```

Replace the top of `src/app/globals.css`:

```css
@import "tailwindcss";
@import "@accentio/excelsior/theme.css";
@import "@accentio/excelsior/styles.css";
```

The site writes no `@source` line. `theme.css` carries its own.

- [ ] **Step 5: Fix the Badge call sites**

`s9-proyectos.section.tsx` passes a `color` string today. Map each to a tone:

```tsx
<Badge variant="soft" tone="brand">{p.badge}</Badge>
```

- [ ] **Step 6: Build the site and compare**

Run: `npm run build` in the site repository.
Expected: the build succeeds, and the rendered home page is visually identical to `main` at the four component call sites. If any Excelsior utility is missing from the built CSS, the `@source` inside `theme.css` is wrong. Fix the package, republish, reinstall.

- [ ] **Step 7: Delete the old copy in the same commit**

```bash
git rm -r src/excelsior
```

Verify nothing still references it:

```bash
grep -rn "@/excelsior" src/ && echo "STILL REFERENCED" || echo "clean"
```

Expected: `clean`.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "refactor(excelsior): consume the published package and drop the vendored copy

The design system now resolves from node_modules instead of src/excelsior.
Badge's free-form colour prop is replaced by semantic tones, and the CSS
entry moves to the package's theme.css and styles.css."
```

---

## Self-Review

**Spec coverage.** §0 maps to Task 1. §3.2 and §3.3 map to Tasks 1 and 5. §3.5 maps to Task 8. §4 maps to Tasks 2 and 3. §5 maps to Tasks 3, 4 and 7. §6.8 and §6.9 map to Tasks 9 to 12. §9.3 maps to Task 6. §9.4 maps to Tasks 7 and 13. §10 steps 1 to 5 map to Tasks 1 to 14.

**Type consistency.** `buttonVariants` and `badgeVariants` are the only cva exports, named the same way in their task and their test. `useExcelsior` returns `{ portalContainer }` in Task 8 and nothing later renames it. `MaterialKind` and `MaterialElevation` are declared once, in Task 11, and the utility name `bg-<kind>-<n>dp` is used identically in Tasks 11 and 13. Card's seven parts are named once, in Task 12, and the lab specimen of Task 13 imports exactly those names.

**Ordering dependencies.** Guards 2, 3 and 11 read `fixtures/consumer-flat/dist/app.css`, produced by Task 7. Until Task 7 runs they pass vacuously on a missing file, which Task 7's own test catches. Task 13 imports every subpath published by Tasks 8 to 12, so it cannot run earlier. Task 13 sits before Task 14 on purpose: a tweak found on the lab page costs an edit, and the same tweak found after the cutover costs a republish and a reinstall.

**A correction this plan carries.** The first draft treated Material as a component only. Dash implements it as Tailwind utilities consumed inside a `cva` string, and that form is the one that composes, so Task 11 ships utilities first and keeps the component as sugar over them. Spec §6.8 records the same change.
