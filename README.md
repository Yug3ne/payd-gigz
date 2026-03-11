# Payd Gigz

Nuxt 4 app with a SQLite database powered by Drizzle ORM.

This guide covers:

- initializing the application locally
- running Drizzle migrations
- updating the schema safely
- common migration and DB troubleshooting

## Tech stack

- Nuxt 4
- Drizzle ORM + Drizzle Kit
- SQLite (`@libsql/client` + `drizzle-orm/libsql`)
- `pnpm` package manager

## Prerequisites

- Node.js 20+ (recommended)
- `pnpm` installed globally

## 1) Install dependencies

```bash
pnpm install
```

## 2) Configure environment variables

Create `.env` (or update existing one):

```bash
cp .env.example .env
```

Minimum required variables:

```bash
PAYD_CONNECT_BASE_URL=http://localhost:8000/v1
DB_FILE_NAME=file:payd-gigz.db
```

Notes:

- `DB_FILE_NAME` is used by both runtime DB connection and Drizzle Kit migration commands.
- For local SQLite, keep it as `file:payd-gigz.db` unless you intentionally want another file.

## 3) Initialize database schema (Drizzle migrations)

From a fresh checkout, apply all existing migrations:

```bash
pnpm exec drizzle-kit migrate --config=drizzle.config.ts
```

This creates/updates your SQLite DB file and applies migration files from `drizzle/`.

Current migration state is tracked by:

- SQL files in `drizzle/*.sql`
- journal metadata in `drizzle/meta/_journal.json`

## 4) Run the application

```bash
pnpm dev
```

App runs on:

- [http://localhost:3000](http://localhost:3000)

## Database initialization behavior in this project

This codebase has two schema mechanisms:

1. **Drizzle migrations** (source of truth for schema evolution)
   - Config: `drizzle.config.ts`
   - Schema file: `server/database/schema.ts`
   - Migration folder: `drizzle/`

2. **Runtime bootstrap guard** (`ensureDatabaseSchema`)
   - File: `server/database/bootstrap.ts`
   - Ensures auth/tenant tables and selected tenant columns exist at runtime.
   - Called from auth flows (register/login/session checks).

Recommendation:

- Use **Drizzle migrations** for all intentional schema changes.
- Treat runtime bootstrap as safety/backward-compat support, not primary migration workflow.

## Drizzle schema update workflow (recommended)

When you change DB tables/columns:

### Step A: Update schema definitions

Edit:

- `server/database/schema.ts`

### Step B: Generate migration SQL

```bash
pnpm exec drizzle-kit generate --config=drizzle.config.ts --name your_change_name
```

Example:

```bash
pnpm exec drizzle-kit generate --config=drizzle.config.ts --name add_wallet_status
```

This creates a new SQL migration file in `drizzle/`.

### Step C: Review generated SQL

Open the new file in `drizzle/` and confirm:

- expected table/column changes
- no destructive change unless intentional
- correct defaults / nullability / constraints

### Step D: Apply migration locally

```bash
pnpm exec drizzle-kit migrate --config=drizzle.config.ts
```

### Step E: Validate application behavior

- Start app: `pnpm dev`
- Exercise affected endpoints/pages
- Verify reads/writes against updated schema

## Common Drizzle commands

Generate migration from schema diff:

```bash
pnpm exec drizzle-kit generate --config=drizzle.config.ts --name <migration_name>
```

Apply pending migrations:

```bash
pnpm exec drizzle-kit migrate --config=drizzle.config.ts
```

Push schema directly (quick local prototyping; not ideal for team/prod workflows):

```bash
pnpm exec drizzle-kit push --config=drizzle.config.ts
```

Open Drizzle Studio:

```bash
pnpm exec drizzle-kit studio --config=drizzle.config.ts
```

## First-time local reset workflow

If you want to rebuild DB from scratch locally:

1. Stop dev server.
1. Delete local DB file (default `payd-gigz.db`).
1. Re-run migrations:

```bash
pnpm exec drizzle-kit migrate --config=drizzle.config.ts
```

1. Start app:

```bash
pnpm dev
```

## Troubleshooting

### `DB_FILE_NAME` missing / Drizzle config fails

Symptoms:

- migration commands fail reading DB credentials

Fix:

- ensure `.env` exists and contains `DB_FILE_NAME=file:payd-gigz.db`

### App starts but auth tables/columns are missing

Fix order:

1. Run migrations with `drizzle-kit migrate`
2. Hit auth endpoints (register/login) so `ensureDatabaseSchema()` can apply compatibility safeguards

### Migration generated unexpected SQL

Fix:

- verify your edits in `server/database/schema.ts`
- regenerate with a clearer migration name
- review SQL before applying

### Schema drift between environments

Fix:

- avoid manual DB edits
- keep all schema changes in migration files
- run `migrate` consistently in each environment

## How the app works (comprehensive)

This app is a multi-tenant "gig payments workspace" built as a Nuxt fullstack app:

- frontend pages and forms in `app/*`
- internal BFF API routes in `server/api/*`
- external money operations delegated to Payd Connect
- local product/workspace state stored in SQLite with Drizzle

### High-level architecture

There are three layers:

1. **Frontend (Nuxt pages + Vue components)**
   - Users interact with dashboard pages, forms, and tables.
   - Data fetching/mutations use Vue Query composables in `app/composables/queries/*`.

2. **BFF/API layer (`/api/*` handlers)**
   - Routes in `server/api/*` validate requests, enforce auth, and orchestrate workflows.
   - The frontend never calls Payd Connect directly.

3. **Data and integrations**
   - Local app domain data (tenants/users/gigs/milestones/gig transactions) is in SQLite (`server/database/schema.ts`).
   - Wallet/collection/payout/escrow/transaction operations run against Payd Connect through `server/utils/payd-client.ts`.

### Frontend structure and behavior

Main UI pages:

- `app/pages/index.vue`: overview dashboard, wallet metrics, pending approvals, recent transactions.
- `app/pages/gigs/index.vue`: gig list and creation.
- `app/pages/gigs/[id].vue`: gig detail, milestones, allocation, activity, payout flow.
- `app/pages/wallets.vue`, `app/pages/escrow.vue`, `app/pages/approvals.vue`, `app/pages/settings.vue`: operations and admin controls.
- `app/pages/auth/login.vue`, `app/pages/auth/register.vue`: auth entry points.

Layout/navigation:

- `app/layouts/default.vue` contains global shell, sidebar, page header, toast host, logout action, and theme toggle.

Data-fetching model:

- Vue Query is configured in `app/plugins/vue-query.ts` with:
  - `staleTime: 30s`
  - `retry: 1`
  - `refetchOnWindowFocus: false`
- Each domain has query keys + hooks (`useWallets`, `useTransactions`, `useGigs`, etc.).
- Mutations invalidate relevant keys so views refresh after writes.

API client pattern:

- Frontend Axios client lives in `app/services/api.ts` and targets `/api`.
- Domain services (`app/services/*.ts`) expose typed methods.
- Shared payload/response contracts are centralized in `app/types/api.ts`.

### Authentication and tenant model

Auth is session-cookie based and tenant-scoped.

Flow:

1. `POST /api/auth/register`
   - creates tenant + owner user in SQLite
   - creates a session row (`auth_sessions`)
   - sets `pg_session` httpOnly cookie

2. `POST /api/auth/login`
   - verifies credentials against `auth_users`
   - creates session + cookie

3. `GET /api/auth/me`
   - returns active user + tenant profile if cookie is valid

4. `POST /api/auth/logout`
   - deletes session and clears cookie

Enforcement:

- Client route guard: `app/middleware/auth.global.ts`
  - allows `/auth/login` and `/auth/register`
  - redirects unauthenticated users to login
- Server API guard: `server/middleware/auth.ts`
  - protects almost all `/api/*` routes
  - attaches `event.context.auth` for downstream handlers

Tenant isolation:

- Most DB reads/writes include `tenantId = auth.tenant.id`.
- This prevents cross-tenant access to gigs/users/milestones and related records.

### Database domain model (local app state)

Key tables (in `server/database/schema.ts`):

- `tenants`: workspace/account and tenant-level Payd credentials
- `auth_users`, `auth_sessions`: local auth system
- `users`: client/talent/admin business users
- `gigs`: gig agreements and aggregate money states
- `milestones`: itemized payout checkpoints per gig
- `gig_transactions`: internal audit link between gig events and Payd tx/escrow IDs
- `integrator_owners`: ownership mapping for integrator accounts

The local DB stores workflow state and references; external ledger movements happen in Payd Connect.

### Payd Connect integration model

Server-only client:

- `server/utils/payd-client.ts` builds an Axios client from tenant credentials.
- Credentials are read from the authenticated tenant (never exposed to browser).
- Errors are normalized through `handlePaydError(...)` into consistent API responses.

Initialization:

- Tenant credentials are configured from Settings via `POST /api/init`.
- `is_initialized` controls whether the workspace has completed Payd setup.

### API surface by capability

Route groups in `server/api`:

- `auth/*`: register/login/me/logout
- `init/*`: initial Payd account binding/config
- `settings/*`: read/update integrator settings
- `wallets/*`: wallet CRUD + balance/reactivation
- `collections/*`: incoming funds (mpesa/pan-african/card)
- `escrows/*`: create/release/cancel escrow holds
- `payouts/*`: payout initiation and approvals
- `transactions/*`: transaction listing/detail/treasury/commissions
- `fees/*`: owed fees + settlement/retry flows
- `webhooks/*`: webhook config, rotation, deliveries
- `transfers/*`: P2P transfer operations
- `gigs/*`: local gig and milestone lifecycle + payout orchestration
- `users/*`: local business user management
- `networks/*`: grouped network/channel metadata

### End-to-end workflow examples

#### 1) First workspace bootstrap

1. User registers (`/auth/register`) and session is created.
2. User goes to Settings and submits Payd credentials.
3. `POST /api/init` calls Payd `/init`, stores tenant credentials, marks tenant initialized.
4. Dashboard now enables normal operations.

#### 2) Wallet and funding flow

1. User creates wallet from UI (`POST /api/wallets`).
2. User runs collection form (`POST /api/collections/*`).
3. Handler forwards to Payd; resulting transaction appears in approvals/transactions lists.

#### 3) Gig lifecycle

1. Create gig (`POST /api/gigs`) with client/talent and optional milestones.
2. Add/edit/remove milestones via nested milestone routes.
3. Collect funds / hold escrows through payments and escrow endpoints.
4. Trigger payout from gig detail (`POST /api/gigs/:id/payout`):
   - validates tenant + gig + participants
   - resolves wallet and destination phone
   - releases any escrowed milestones first
   - submits payout through Payd
   - records local `gig_transactions`
   - updates milestone statuses and gig released/completed totals

This route is the main "orchestrator" where local workflow state and external payout state are synchronized.

### Runtime schema safety

In addition to formal Drizzle migrations, auth flows call `ensureDatabaseSchema()` from `server/database/bootstrap.ts`.

Purpose:

- create required auth/tenant tables if missing
- add compatibility columns in older local DBs
- keep old local environments from failing during login/register

Use migrations for intentional schema changes; treat runtime bootstrap as a safety net.

## Build and preview

Build:

```bash
pnpm build
```

Preview production build:

```bash
pnpm preview
```
