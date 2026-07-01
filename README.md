# Medley — Cohort Health Snapshot

A focused full-stack slice demonstrating product judgment, data modeling, SQL metric derivation, Express/TypeScript API design, and React/Mantine UI structure.

## Stack

| Layer     | Technology                                                           |
|-----------|-----------------------------------------------                       |
| Frontend  | React 19, Vite, Mantine v8, TanStack Query, React Router 7, Recharts |
| Backend   | Express 4, TypeScript, raw `pg`                                      |
| Database  | PostgreSQL 16                                                        |
| Monorepo  | npm workspaces                                                       |
| Types     | Shared via `packages/shared`                                         |

## Repo Structure

```
Cohort Managers/
  README.md
  package.json          — root npm workspaces config
  tsconfig.base.json    — shared TS config
  docker-compose.yml    — local PostgreSQL
  .env.example

  apps/
    api/                — Express 4 API (@medley-test/api)
      src/
        app.ts          — Express app setup
        server.ts       — entry point
        db/pool.ts      — pg Pool
        middleware/     — error handler
        modules/
          cohortHealth/ — cohort list + health snapshot
          groupHealth/  — group detail drill-down
          participants/ — cross-cohort participant views

    web/                — React SPA (@medley-test/web)
      src/
        main.tsx        — React root
        App.tsx         — router
        api/            — fetch client
        components/     — tables, cards, drawers, survey panels
        pages/          — cohorts, cohort health, group detail, participant cuts
        test/           — Vitest setup

  packages/
    shared/             — shared TypeScript types (@medley-test/shared)
    db/                 — migrations, seed, scripts
```

## Setup

### 1. Prerequisites

- Node.js 20+
- Docker + Docker Compose

### 2. Environment

```bash
cp .env.example .env
```

### 3. Start PostgreSQL

```bash
docker compose up -d
```

### 4. Install dependencies

```bash
npm install
```

### 5. Run migrations

```bash
npm run db:migrate
```

### 6. Seed demo data

```bash
npm run db:seed
```

### 7. Start API and frontend

```bash
npm run dev
```

- API: http://localhost:4000
- Web: http://localhost:5173
- PostgreSQL: localhost:5433

## Other Commands

```bash
# Type-check all packages
npm run typecheck

# Build all packages
npm run build

# Run API and web tests
npm test

# Reset the database (drops all tables)
npm run db:reset
# Then re-run migrate and seed

# Generate seed SQL from a spreadsheet
npm run db:import -- path/to/file.xlsx

# Generate seed SQL from the default exercise workbook
npm run db:generate-seed
```

## API Endpoints

Base URL: `http://localhost:4000`

```
GET /api/cohorts
GET /api/cohorts/:cohortId/health-snapshot
GET /api/cohorts/:cohortId/groups/:groupId
GET /api/participants
```

Primary shared response types live in `packages/shared/src`.

### Demo cohort

```
GET http://localhost:4000/api/cohorts/11111111-1111-1111-1111-111111111111/health-snapshot
```

For full request and response shapes, see `docs/API.md`.

### Error responses

| Status | Meaning                        |
|--------|--------------------------------|
| 400    | Invalid UUID for cohortId      |
| 404    | Cohort not found               |
| 500    | Unexpected server error        |

## Known Limitations

- No authentication — the API is open. Auth is intentionally out of scope.
- Migrations are applied naively (no migration history table). Re-running against an existing schema will error. Use `npm run db:reset` to start clean.
- Spreadsheet import is tailored to the exercise workbook format rather than being a general-purpose ingestion pipeline.
- Health thresholds are hardcoded defaults, not configurable per cohort.
- Test coverage is partial rather than exhaustive.
