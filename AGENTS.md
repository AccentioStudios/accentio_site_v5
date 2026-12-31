<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# accentiostudios.com — v5

Fifth iteration of the Accentio Studios site. Migration to **Next.js + Clean Architecture**. Important pages (home first) are **SSR** via Server Components.

## Brand & design direction (source of truth)

The site has ONE narrative: **el ascenso** — the scroll is a flight, from pre-despegue
to aterrizaje, and the landing falls where the visitor is. Read these
before touching any UI/copy/visual:

- **`docs/brand/narrative.md`** — brand canon (the concept, the dual reading
  Ascenso/Acento, and the **regla madre**).
- **`docs/design.md`** — design direction: how the canon maps to Excelsior + the
  build.

**Regla madre:** premium, not caricature. The **planets + rocket motif STAYS** — it is
the core visual language. What's retired is the flat-2D cartoon execution, NOT the
motif. Agreed technique: **3D with toon shading** (cel-shaded). The site is one flight:
inside the rocket (hero) → leave the initial planet → pass planets in front/behind →
orbit → **land at the footer** (where the visitor is). Headlines: one word
in **italic** = "el acento". Altitude rises as the visitor scrolls down.

> Note: the 13 sections already follow this flight sequence over one shared 3D scene.
> The planets are toon-shaded; the outline and the toon on the rest of the rocket are
> still pending. See `docs/design.md` §"Upgrade path" / §"Estado". Don't start that
> visual work without an explicit go-ahead.

## Stack

- **Next.js 16.2.7** (App Router) — newer than most training data; consult `node_modules/next/dist/docs/`.
- **React 19.2.4** — Server Components by default; `'use client'` only on interactive islands.
- **Tailwind CSS v4** — PostCSS-based (`@tailwindcss/postcss`), no `tailwind.config.js`; configure via `@theme` in CSS.
- **TypeScript strict**, path alias `@/*` → `./src/*`.
- Package manager: npm (`package-lock.json`).

### Next 16 caveats (verify in docs before coding)

- Request APIs are async: `cookies()`, `headers()`, `params`, `searchParams` must be `await`ed.
- Prefer caching/`fetch` semantics as documented for 16; do not assume 13/14 behavior.
- `next.config.ts` is TypeScript.

## Architecture — Clean Architecture (3 layers)

Reference: dev.to/behnamrhp "Stop Spaghetti Code: How Clean Architecture Saves Next.js Projects". Adapted with **manual DI** (factory composition, no tsyringe) and **full MVVM** presentation.

**Dependency rule — strictly inward:** `app` (presentation) → `feature` (business) ; `bootstrap` wires them. `feature/domain` depends on **nothing** (framework-agnostic, no React/Next imports). `data` implements `domain` interfaces. Presentation reaches usecases only through DI factories in `bootstrap/di`.

```
src/
├── app/                          # PRESENTATION (Next App Router + MVVM)
│   ├── layout.tsx, globals.css
│   └── <feature>/                # e.g. home/
│       ├── page.tsx              # route entry (RSC) — calls controller, renders view/server
│       ├── controllers/          # server-side: orchestrate usecases for the view
│       ├── vm/                    # ViewModels — client UI state/logic (hooks)
│       └── view/
│           ├── server/           # server components (SSR, no 'use client')
│           └── client/           # client islands ('use client')
│               └── <component>/
│                   ├── <component>.view.tsx
│                   └── style/
├── feature/                      # BUSINESS LOGIC (framework-agnostic)
│   ├── core/<domain>/            # main business domains
│   │   ├── domain/
│   │   │   ├── entity/           # business objects + behavior (e.g. getFullName())
│   │   │   ├── usecase/          # orchestrate business processes
│   │   │   ├── i-repository/     # repository interfaces (contracts)
│   │   │   └── failure/          # domain error types
│   │   └── data/
│   │       ├── repository/       # implements i-repository, talks to datasources
│   │       └── mapper/           # DTO <-> entity translation
│   ├── generic/                  # reusable cross-feature logic
│   └── support/                  # helper logic
└── bootstrap/                    # CONFIG + WIRING
    ├── di/                       # manual factory composition (makeXUseCase)
    ├── config/  (server/ client/)
    ├── endpoint/                 # base URLs / API endpoints
    ├── helper/
    └── i18n/
```

### Dependency Injection — manual factories

No DI library. `bootstrap/di` exposes `make*` factories that construct usecases with their concrete repositories. RSC/server-component friendly, zero decorators.

```ts
// src/bootstrap/di/example.di.ts
import { GetThing } from '@/feature/core/thing/domain/usecase/get-thing.usecase'
import { ThingRepository } from '@/feature/core/thing/data/repository/thing.repository'
import { httpClient } from '@/bootstrap/config/server/http'

export function makeGetThing() {
  return new GetThing(new ThingRepository(httpClient))
}
```

> **Static-content exception:** when a feature has no real business logic (its
> "usecase" would be a pure forward to the repository), skip the usecase layer —
> the factory returns the repository and the controller calls it directly. `home`
> is such a case: `makeHomeRepository()` → `HomeRepository.getHome()`, no usecase.
> `blog` is another one: it only reads the articles.
> Features with actual logic keep the `make<UseCase>` shape above.

### SSR / data flow

- `page.tsx` is a **Server Component**. It calls its **controller**, which invokes a usecase (or the repository directly, for static-content features) via a `make*` factory; data resolves server-side → SSR (and streaming where useful).
- Render through `view/server`. Push interactivity into `view/client` islands; client UI state/logic lives in `vm/` hooks.
- Never put `'use client'` at page/layout level — only on the smallest island that needs it.

## Naming conventions

- `*.usecase.ts`, `*.entity.ts`, `*.repository.ts`, `*.mapper.ts`, `i-*.repository.ts`, `*.di.ts`, `*.view.tsx`, `*.vm.ts`.
- Domains under `feature/core|generic|support/<domain>/`.

## Status

Scaffold built. `src/app/` (App Router) + `feature/core/home` (domain/data) +
`bootstrap/di` trees exist. The home route `/[locale]` renders the
**"El viaje de crear"** storyboard (13 SSR section components + a client shell that
owns the scroller). `next build` passes.

### Two versions of Excelsior

The home page, the privacy page and the 404 use the old copy in `src/excelsior/`. The
Accentio Labs pages use the package `@accentiostudios/excelsior` 1.0, in React and
Tailwind.

- Each group of routes imports its own stylesheet in its layout: `app/[locale]/(site)/`
  and `app/[locale]/labs/`. The two never load together, so every link between them is a
  plain `<a>` (a full page load), never `next/link`.
- The package is internal: it lives in GitHub Packages, private, and never goes into this
  repo, which is public. `.npmrc` sends the `@accentiostudios` scope there. Reading it needs
  a classic token with `read:packages`: on Vercel it is in the `NPM_RC` variable, and on a
  computer in the `.npmrc` of the user.

### Accentio Labs project pages

`/[locale]/labs/[slug]` is the page of one product: what it is, the shapes
it comes in, a demo to use, the panel of the business, the questions before an order and the
steps to get one. It presents a finished product, and its link asks for it. Maneki uses it.

- Text: `feature/core/labs/data/datasource/content/<slug>.ts`, in the three languages.
- `app/labs/view/server/lab-page.view.tsx` is the shared template. Each product brings its
  colour, the pattern and the art of the first screen, its demo and its panel. A drawing of
  the product copies its approved design.
- The card of the home carousel opens the page with `page: "/labs/<slug>"` in `shared.ts`.
- Its contact links go to `/<lang>?product=<name>#contact`. The form reads the name, checks it
  against the products of the home page, and starts with that topic chosen.
- The card grows into the page with a view transition: `app/_components/labs-opening.tsx`.
  Its `@view-transition` rule stays inside the HTML, because from a stylesheet Chrome
  skips it on a first visit. The art of a new product needs
  `view-transition-name: lab-art`, as in `maneki.css`.
- Share images: `public/labs/<slug>-og-<lang>.png`, 1200×630.

### Accentio Payments page and its waitlist

`/[locale]/labs/payments` has its own route and its own template
(`app/labs/view/server/payments-page.view.tsx`), with its text in `content/payments.ts`.

- `feature/core/waitlist` holds the rules of the form: the signed link, its seven days, the
  consent and who is already on the list. HubSpot keeps the contacts and Mailgun sends the emails.
- Routes: `POST /api/payments/waitlist` and `POST /api/payments/waitlist/confirm`. The link of the
  email opens `/[locale]/labs/payments/confirm`, with its data after the `#`.
- `src/proxy.ts` skips `/api`.
- Setup, variables and properties of HubSpot: `docs/lista-de-espera.md`. A missing variable makes
  the form answer 503, and the page keeps working.
- Share images: `public/labs/payments-og-<lang>.jpg`, 1200×630.

### Tests

`npm test` runs Vitest over `src/**/*.test.ts`. Tests guard business rules, such as the signature
and the expiry of a link. Look at the page to check how it looks.

The address of the site lives in `bootstrap/config/site.ts` (`SITE_URL`).

### Blog on the home page

`feature/core/blog` reads the RSS feed of `blog.accentiostudios.com` (Ghost, Spanish
only) and S12 shows the three newest articles that S7 does not already link.

- The home page is prerendered and refreshes at most once an hour (`revalidate` in
  `blog.rss.ts`).
- If the blog fails on the deployed site, the controller throws on purpose: Next keeps
  serving the last good page. A build and the dev server go on without articles.

### i18n (es · en · pt) — hard rule

**Every page and sub-page MUST ship the language selector.** Routing is sub-path
(`/es`, `/en`, `/pt`) so each language has its own indexable URL, translated
metadata and its own OG image.

- `src/bootstrap/i18n/locale.ts` — `Lang`, `DEFAULT_LANG`, `matchLang()`, tags.
- `src/proxy.ts` — **Next 16 renamed `middleware` → `proxy`**. Redirects a
  locale-less path using: explicit cookie → `Accept-Language` → default.
- `src/app/[locale]/…` — all routes; `generateStaticParams` prerenders the three.
  `app/layout.tsx` is a pass-through; `<html lang>` lives in `app/[locale]/layout.tsx`.
- `src/app/_components/language-switcher.client.tsx` — swaps the locale segment,
  persists to localStorage **and** a cookie (the proxy reads the cookie).
- Copy: `feature/core/home/data/datasource/content/home.{es,en,pt}.ts`, with
  locale-independent values (gradients, URLs) in `shared.ts`. Headlines are
  `{pre, accent, post}` so the italic accent word survives translation.

Pending: the rest of the **3D toon-shaded render** per `docs/design.md` §"Upgrade path";
a copywriter pass over the EN/PT translations (first draft was machine-written).
