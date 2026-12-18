# GymOS implementation progress

## Phase 1 — Architecture, brand, and public website

- [x] Preserve the Next.js and Express app boundaries; use npm scripts for this local environment.
- [x] Add a GymOS wordmark, mark, and favicon as original SVG assets.
- [x] Add project-owned SVG illustrations for the gym floor, member workflow, coaching, community, support, and member portal.
- [x] Implement the responsive homepage and shared marketing navigation/footer.
- [x] Implement all requested company, feature, and solution routes with per-page metadata.
- [x] Implement support center routes and browser-side ticket preview.
- [x] Implement legal center routes as editable drafts, clearly marked for counsel review.
- [x] Implement account-flow screens and distinct owner, staff, member, and admin route trees.
- [x] Add sitemap, robots, print styles, and custom error pages.
- [x] Web typecheck, lint, and production build pass.

Image generation was not available through this environment. The project uses original SVG illustrations as the temporary fallback; these are not generated photographs.

## Phase 2 — PostgreSQL, Prisma, identity, and tenant-scoped member APIs

- [x] Add normalized core models for users, gyms, branches, roles/permissions, refresh tokens, members, gym memberships, attendance, payments, SaaS plans/subscriptions, and audit logs.
- [x] Validate the Prisma schema and generate the Prisma client.
- [x] Generate an initial PostgreSQL migration from the schema.
- [x] Add starter plan and permission seed data.
- [x] Add owner registration, login, refresh-token rotation, logout, and current-user APIs.
- [x] Add tenant-scoped member list/create/read/update/archive APIs.
- [x] Derive gym context from signed access-token claims; validate current gym status.
- [x] Apply staff branch scopes and permission checks to member routes.
- [ ] Apply the migration and seed data against a running PostgreSQL instance.
- [ ] Add integration tests for registration, refresh rotation, member CRUD, permissions, and cross-tenant isolation.
- [ ] Connect the account and member UI forms to the API.
- [ ] Implement the remaining gym operation, support, billing, and platform modules.

Docker is not installed in the current environment, so the migration SQL has not been applied to a database. API TypeScript checks and runtime/database checks remain pending.

## Part 1 — Tenant gym visitor websites

- [x] Add `/gym/[gymSlug]` and tenant subroutes for about, gallery, memberships, trainers, programs, facilities, contact, trial booking, join, FAQ, and draft legal pages.
- [x] Add a premium editorial homepage, responsive mobile navigation, gallery filters/lightbox, reduced-motion support, per-tenant metadata, and direct visitor actions.
- [x] Add a tenant public-content read endpoint. It exposes only active/trial gyms, published website JSON, active branches, and gym-scoped membership plans.
- [x] Persist contact inquiries, free-trial requests, and membership applications with gym ownership and duplicate-request checks.
- [x] Keep membership applications pending; the API does not activate membership or claim payment until a verified payment integration exists.
- [x] Regenerate the initial migration with website content and visitor lead/application tables.
- [ ] Apply the migration and verify the visitor APIs against PostgreSQL.
- [ ] Add owner dashboard controls for publishing site content, gallery items, and SEO settings.
- [ ] Add payment checkout, staff notifications, media upload/video gallery, custom-domain routing, and database-backed dynamic sitemap.

Visitor pages use original SVG artwork as temporary visuals because image generation was unavailable. Configured published gallery items can replace the artwork. Testimonials and transformation stories are omitted unless a gym publishes them.

## SEO management — Phase 1 foundations (2026-12-15)

- [x] Add normalized Prisma models for page metadata, Open Graph, Twitter Cards, JSON-LD schemas, image metadata, redirects, and robots settings, scoped to the platform or a gym tenant.
- [x] Add a non-destructive PostgreSQL migration for the SEO tables and indexes.
- [x] Add authenticated, scope-checked SEO page CRUD, metadata, social-card, schema, image-metadata, redirect, robots/settings, dashboard-statistics, and audit APIs.
- [x] Expose published/indexable metadata, robots directives, and sitemap entries through read-only public endpoints.
- [x] Add a platform-admin SEO editor for page title, description, keywords, canonical, robots, Open Graph, Twitter, publish state, and create/update/delete actions.
- [x] Connect server-rendered metadata lookup for the homepage, company pages, feature/solution pages, and tenant gym pages, with existing metadata as fallback.
- [x] Connect sitemap and robots generation to persisted SEO settings.
- [x] Validate the Prisma schema and pass API and web TypeScript checks.
- [ ] Seed existing public page routes into SEO records and provide sensible metadata defaults.
- [ ] Add a configured media storage provider before implementing actual image upload/replace/delete; the upload endpoint currently returns 503 and image APIs manage metadata for existing image URLs.
- [ ] Add owner UI for tenant SEO, full image/schema/technical settings interfaces, redirect execution middleware, per-page SEO previews, and editor/manager/viewer role permissions.
- [ ] Apply the migration to PostgreSQL and exercise the routes against a running database. `prisma migrate deploy` and seeding were attempted against the local `gymos` database, but the database rejected the configured credentials; migration and seed completion could not be verified.
- [ ] Add API and frontend integration tests, dynamic blog/content routes, and server-rendered JSON-LD tests.

The initial SEO phase is deliberately partial. The SEO editor is available at `/admin/seo` for authenticated platform administrators. SEO APIs are under `/api/v1/seo`; administrative endpoints require the existing platform-admin or gym-owner access token, while `/public/*` endpoints expose published page fields only. No upload provider, database instance, or test suite is configured yet, so those items remain pending rather than being represented as complete.
## Important limits

The role-specific screens are route and UX scaffolds, not authenticated production portals. Only owner authentication and member CRUD API foundations exist. The dashboard and homepage product figures are labeled preview data. Razorpay, email, Cloudinary, Redis/BullMQ, reports, and live support workflows are not connected. Legal documents are drafts, not legal advice or approved contracts.

## Architecture decisions

- GymOS SaaS subscriptions and gym member subscriptions use separate Prisma models.
- Gym-scoped records carry gymId; handlers derive it from authenticated server-side context.
- Staff branch scopes come from assigned branches, not request-supplied tenant identifiers.
- Platform administration uses separate role checks and route namespace.
- Financial amounts use Prisma Decimal and timestamps use UTC DateTime values.
