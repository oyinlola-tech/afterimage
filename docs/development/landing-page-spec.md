# Landing page specification

The Afterimage landing page reuses the layout system, spacing, type scale, palette and interaction patterns of the incident.io homepage (reviewed 14 December 2026) and maps every section to Afterimage. Copy, logos, product screenshots, photography, testimonials and licensed typefaces are not copied. Every visual on the page is built in code from synthetic data and every link resolves to a page on this site.

The single source of truth for navigation, buttons and footer links is `apps/web/src/content/site.ts`. Section copy lives in `apps/web/src/content/sections.ts`, and synthetic product data for the device mockups lives in `apps/web/src/content/demo.ts`.

## Design tokens

| Token                           | Value                      | Use                                                                   |
| ------------------------------- | -------------------------- | --------------------------------------------------------------------- |
| `--surface-primary`             | `#ffffff`                  | Page background, cards                                                |
| `--surface-secondary`           | `#f8f5f0`                  | Announcement bar, toggle sections, product cards, secondary buttons   |
| `--surface-tertiary`            | `#f1ebe2`                  | Toggle track, mockup panels, window chrome, hovered secondary buttons |
| `--surface-quaternary`          | `#e4d9c8`                  | Pressed secondary buttons                                             |
| `--content-primary`             | `#161618`                  | Headings and body                                                     |
| `--content-secondary`           | `#161618a8`                | Supporting copy                                                       |
| `--content-tertiary`            | `#16161866`                | Meta text                                                             |
| `--stroke-primary`              | `#16161814`                | Borders and dividers                                                  |
| `--accent-500`                  | `#f25533`                  | Primary buttons, links, active tabs                                   |
| `--accent-600` / `--accent-700` | `#dd340d` / `#a8280b`      | Hover and pressed states                                              |
| `--accent-100`                  | `#fddfd9`                  | Operational ring, icon tiles                                          |
| Serif display                   | Newsreader (Google Fonts)  | H1–H4, footer column titles                                           |
| Sans                            | Inter Tight (Google Fonts) | Body, navigation, buttons                                             |
| Mono                            | Geist Mono (Google Fonts)  | Terminal, identifiers                                                 |

Type scale: H1 80px/1.0, −3.2px tracking (44px below 1024px); H1-60 60px/1.1; H2 44px/1.1, −1.32px; H3 36px/1.15, −0.9px; H4 24px/1.3 medium; body-lg 24px; body 18px/1.4, −0.18px; body-sm 16px; body-xs 14px. Radii: 8px (cards), 12px (collage), 16px (Tombstone cards), pill (buttons). Content widths: 1512px shell, 1192px sections, 991px product header, 794px hero copy.

## Breakpoints and responsive behavior

- **≥1024px (desktop):** centred main navigation with hover/click mega menus; hero shows the interactive desktop collage scaled from a 1696×1024 stage; platform rings render as concentric arcs; product cards use a `400px / 1fr` grid with a sticky product tab bar; scenario carousel shows logo tiles and stacked cards.
- **640–1023px (tablet):** menu button opens the full-screen menu; hero shows the static dashboard window; product cards stack; Tombstone cards render two per row.
- **<640px (mobile):** hero buttons stack full width; platform rings collapse into labelled chip groups; Tombstone cards render one per row; footer columns stack.

## Section map

| #   | Reference section                                     | Afterimage section                                                                                                                                                                              | Interaction                                                                                               |
| --- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| 1   | Announcement bar                                      | “NEW: How Afterimage verifies that deleted data stays gone”                                                                                                                                     | Link to `/docs/verification`                                                                              |
| 2   | Sticky header, mega menus, mobile drawer              | Product, Solutions, Resources menus; Scenarios, Availability and GitHub links                                                                                                                   | Blur after scroll, “Get a demo” equivalent appears once hero CTAs leave the viewport, Escape closes menus |
| 3   | Hero headline, subtitle, two CTAs, floating dots      | “Deletion isn’t done until it stays gone.”                                                                                                                                                      | Staggered reveal; dots drift                                                                              |
| 4   | Desktop collage with dashboard, phone, terminal, chat | macOS-style stage with the Afterimage lineage dashboard, mobile request view, CLI session, and verification feed; all marked synthetic                                                          | Click any window to zoom; Escape or click again to reset                                                  |
| 5   | Customer logo wall                                    | “Where copies hide” wordmarks for every artifact type                                                                                                                                           | Hover lifts wordmark                                                                                      |
| 6   | Featured case study with video                        | Synthetic scenario EMP-001 with a receipt preview                                                                                                                                               | “Preview receipt” swaps the panel to the receipt                                                          |
| 7   | Problem / Solution toggle                             | Problem: deleted data resurfaces. Solution: lineage, tombstones and checks                                                                                                                      | Pill toggle with sliding thumb and crossfade                                                              |
| 8   | Platform rings                                        | Interfaces (Dashboard, CLI, API, CI checks, Webhooks), core (Lineage, Deletion, Verification, Receipts), operational layer (Connectors, Policies, Audit, Workers) around the Tombstone registry | Hover tooltips; chips marquee                                                                             |
| 9   | Orange model section with four cards                  | “Built on the tombstone registry”                                                                                                                                                               | Animated network canvas                                                                                   |
| 10  | Four sticky product cards with tabs and quotes        | Lineage, Deletion, Verification, Receipts with mock UI states and engineering principles instead of testimonials                                                                                | Inner tabs swap mock state; sticky tab bar tracks scroll                                                  |
| 11  | Customer stories carousel with G2 stars               | Synthetic scenarios carousel with principle badges                                                                                                                                              | Auto-rotate every 6s, pause on hover, tiles select card                                                   |
| 12  | Gradient final CTA                                    | “Delete it once. Prove it stays gone.”                                                                                                                                                          | Two CTA buttons                                                                                           |
| 13  | Gradient footer                                       | Product, Solutions, Learn, Trust columns; GitHub only                                                                                                                                           | Links                                                                                                     |

## Site map

| Route                             | Purpose                                                                                                                            |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/`                               | Landing page described above                                                                                                       |
| `/product`, `/product/[slug]`     | Product index and one page each for Dashboard, CLI, Lineage, Deletion, Verification and Receipts (`content/product-pages.ts`)      |
| `/solutions`, `/solutions/[slug]` | Solutions index and pages for privacy, security and AI platform teams (`content/solution-pages.ts`)                                |
| `/docs`, `/docs/[slug]`           | Afterimage product documentation written for users, stored in `apps/web/src/content/docs/*.md` and registered in `content/docs.ts` |
| `/error/[code]`                   | Branded status pages for 400, 401, 403, 404, 408, 410, 429, 500, 502, 503 and 504                                                  |
| `/redirect?to=`                   | Outbound interstitial; only URLs under the Afterimage GitHub repository are allowed, everything else renders the 400 scene         |

Every page except the landing page uses `components/site-page.tsx`, so the full gradient call to action and footer appear everywhere. Repository engineering documents in `docs/` are not published on the site.

## Link map

| Label                            | Destination                                                                                                                 |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Announcement                     | `/docs/verification`                                                                                                        |
| Product menu                     | `/product/dashboard`, `/product/cli`, `/product/lineage`, `/product/deletion`, `/product/verification`, `/product/receipts` |
| Solutions menu                   | `/solutions/privacy`, `/solutions/security`, `/solutions/ai-platform`                                                       |
| Resources menu                   | `/docs`, `/docs/quickstart`, `/docs/concepts`, `/docs/cli`, `/docs/connectors`, `/docs/security`                            |
| Scenarios, Availability          | `/#scenarios`, `/docs/availability`                                                                                         |
| GitHub                           | `/redirect` interstitial, then the repository                                                                               |
| See how it works / Read the docs | `/#how-it-works` / `/docs`                                                                                                  |
| Discover links on product cards  | Matching `/product/[slug]` page                                                                                             |
| Footer                           | Product, Solutions, Learn and Trust columns linking to the routes above                                                     |

## Error pages

The error scene (`components/errors/error-scene.tsx`) takes inspiration from the CloudX entry on 404s.design: a quiet serif headline, a slowly rotating 3D ring of ghosted cards that fade at the edges, and a serif “Take me home.” link. Here the cards are the artifact types Afterimage tracks, and a faint status code sits behind the headline. `app/not-found.tsx` (404), `app/error.tsx` and `app/global-error.tsx` (500 with retry), every `/error/[code]` page (429 and 503 include a countdown) and the `/redirect` interstitial all use it. The `/error/[code]` routes are presentation pages and respond with HTTP 200; a host or CDN must map real status codes to them.

## Honesty constraints

- Logos, testimonials and customer counts are replaced by artifact types, engineering principles and labelled synthetic scenarios.
- Every mockup carries a “Synthetic demo” label and uses fictional identifiers only.
- No mockup implies a live integration, a production deletion, or physical erasure.
