# GymOS

GymOS is a multi-tenant gym management SaaS monorepo. It contains a responsive Next.js website, a role-separated workspace preview, an Express API, and a PostgreSQL/Prisma foundation.

## Local development

Requirements: Node.js 22+, npm, and PostgreSQL 16. Docker Desktop is optional if you already have PostgreSQL.

1. Copy apps/api/.env.example to apps/api/.env and apps/web/.env.example to apps/web/.env.local. Set unique local JWT secrets in the API file.
2. Start PostgreSQL with docker compose up -d postgres, or configure DATABASE_URL for your local server.
3. Install each app: npm --prefix apps/web install and npm --prefix apps/api install.
4. Generate the database client: npm run db:generate.
5. Apply the Prisma schema and seed plans: npm run db:migrate, then npm run db:seed.
6. Run the website with npm run web:dev; run the API in a second terminal with npm run api:dev.

The website is available at http://localhost:3000; API health is http://localhost:4000/api/v1/health and API docs are at http://localhost:4000/api/docs.

## Current implementation

- Public marketing, product, solution, support, legal-draft, and account-flow pages.
- Role-separated owner, staff, member, and platform-admin workspace routes.
- Tenant gym websites at `/gym/[gymSlug]` with visitor subpages and responsive gallery, membership, trainer, program, facility, contact, trial, join, FAQ, and legal-draft experiences.
- Gym owner registration creates a gym organization and a 14-day Starter trial.
- Login, short-lived access tokens, HTTP-only refresh cookies, token rotation, and logout.
- Tenant-scoped member CRUD with branch filtering, role permission checks, and audit entries.
- Public tenant website content, contact inquiry, trial request, and pending membership application API foundations.
- Prisma models and an initial PostgreSQL migration for users, gyms, branches, memberships, attendance, payments, SaaS subscriptions, and audit logs.

Workspace screens still show preview or empty-state content until their corresponding APIs are implemented. The dashboard figures and member table at /dashboard are sample data. Support forms remain previews. Gym visitor contact, trial, and membership application forms require the migrated PostgreSQL database. Legal documents are editable drafts and require counsel review. Payment verification, staff email notifications, file storage, Redis, and background jobs are not connected. Membership applications remain pending.

Set NEXT_PUBLIC_SITE_URL to the deployed site origin before deployment. Set strong, distinct JWT secrets in every non-local environment.

