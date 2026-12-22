# Company website

Romanian marketing site with lead forms and a free site check. Next.js App Router, TypeScript, Tailwind, PostgreSQL.

## Commands

- `pnpm db:local`: portable PostgreSQL for development, migrated, on port 5432
- `pnpm dev`: development server on port 3000
- `pnpm build` then `pnpm start`: production build and standalone server
- `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `pnpm test`
- `pnpm test:e2e`: needs a build made with `SITE_FIXTURES=1 SITE_ENV=test`
- `pnpm lighthouse`, `pnpm check:budget`: need a build made without fixtures
- `pnpm check:launch`: lists missing owner data, fails while any is missing
- `pnpm db:generate`, `pnpm db:migrate`
- `pnpm admin:user <email>`: creates an admin account or changes its password. `--reset-2fa` and `--remove` are available
- `pnpm leads:export [file]`, `pnpm leads:retry`, `pnpm leads:cleanup`

Do not run `typecheck` and `build` at the same time: both write `.next/types`.

## Architecture

- `src/config`: brand, company, pricing, services, page registry, navigation. Pages read facts only from here.
- `src/config/pages.ts`: path, title, description, date and audience of every page. Metadata, sitemap, breadcrumbs, Open Graph images and the action bar use it.
- `src/app/(site)`: pages. Each one is wrapped in `SitePage`, which adds header, breadcrumbs, footer, action bar and JSON-LD.
- `src/content`: FAQ and symptom copy as TSX, guides, projects and legal pages as MDX with Zod frontmatter.
- `src/lib/leads`: validation, saving, notification, export. `submitLead` holds the flow, the route only wires dependencies.
- `src/lib/site-check`: free site check. Read `docs/THREAT_MODEL_SITE_CHECK.md` first.
- `src/proxy.ts`: Content Security Policy per page. `scripts/postbuild.ts` hashes the inline scripts of every static page.
- `src/config/themes.ts`: seasonal themes. `src/lib/themes` builds `/site-theme.css`, saves and caches the choice. Read `docs/TEME.md` before adding one.
- `src/config/offers.ts`: products in the offer builder at `/cere-oferta`. Totals and message text are in `src/lib/offer/summary.ts`.
- `/admin`: static shell, data only through `/api/admin/*`, every handler wrapped in `adminRoute`. Read `docs/SECURITATE.md` before changing it.
- `src/lib/admin/authenticate.ts`: the only place that checks a password and a second factor. Sensitive changes call it again.
- `src/db/runtime-role.ts`: rights of the database role used by the site. A new table needs a grant here.
- `src/lib/launch.ts`: launch blockers.

## Non-negotiable rules

1. Never invent facts: clients, testimonials, numbers, prices, certifications, addresses, guarantees. Missing facts go to `docs/TODO_OWNER.md`.
2. Unknown values are `null` in config. The UI hides the element or shows a sensible fallback.
3. The brand name lives only in `src/config/brand.ts`. A test fails otherwise. In MDX use `<BrandName />`.
4. Romanian uses comma-below ș and ț, natural phrasing and "tu". A test rejects cedilla characters.
5. No code comments unless the owner asks.
6. No promises about Google positions or AI answers.
7. Secrets only in environment variables, validated in `src/lib/env.ts`, documented in `.env.example`.
8. No personal data in logs, URLs or analytics events. `logger` accepts only a fixed set of fields.
9. Never deploy or touch DNS without explicit approval.

## Security rules

- Admin changes are recorded with `recordAudit`. `audit_logs` is append-only, enforced by a trigger.
- New public endpoints need an origin check, a body limit and `consumeRateLimit`.
- New browser sources go through `src/lib/security/csp.ts`. Never add `unsafe-inline` or `unsafe-eval`.
- GitHub Actions and Docker images stay pinned by hash.

## Visual identity

Direction "Live preview". It must read as a software company. Reasons are in `docs/DECISIONS.md`.

- Colors come only from the tokens in `globals.css`: mint ground, green dominant, pine text, white surfaces. Pink only as a small mark or behind pine text.
- Fonts: Gabarito for headlines (`display-1` to `display-3`), Onest for text.
- Explain services with working interface pieces from `src/components/demo`, always marked "Exemplu".
- Examples come from tech, shops, salons or offices. Never cars or car repair: visitors read "service" as car service.
- Each home section has its own composition. No repeated card grids, no small caps labels, no arrows after links.
- Never yellow with black, Archivo, expanded heavy type, thick black rules, hazard, steel or port references. A test fails otherwise.
- Dark mode: tokens under `html[data-mode="dark"]` in `globals.css`, choice in `src/lib/color-mode.ts`. Check every new section in both modes. `.demo` windows and `/admin` stay light.
- Motion is CSS only: one entrance on the hero, then only as a response to the visitor.
- Wrap text with hyphenated words in `Keep`, so "site-ul" never breaks.

## Conventions

- Server Components by default. `"use client"` only for real interactivity.
- No inline `style` attributes in pages: the policy blocks them. Use classes.
- Zod stays out of the first load: client code imports `@/lib/leads/schema` dynamically.
- Every visitor-supplied URL goes through `requestOnce`. Never `fetch` it directly.
- Pages must work at 320 px without horizontal scroll, with 44 px touch targets.
- New page: add it to `pages.ts`, create the route, link it, add it to `e2e/support.ts`.
- `updatedAt` changes only when the content changes.
- Fixtures (`SITE_FIXTURES=1`) are fake data for tests. Production refuses to start with them.
- Conventional Commits.
