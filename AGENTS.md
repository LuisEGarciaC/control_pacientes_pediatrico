# AGENTS.md

Pediatric patient management system (`control_pacientes_pediatrico`).

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js (TypeScript, App Router, Tailwind) — port 4200 |
| Backend | NestJS (TypeScript, TypeORM) — port 3000 |
| Database | PostgreSQL 14.3 — port 5432 |
| Container | Docker 25.0.3 + Compose (DB only) |
| Package mgr | Bun |

## Structure

```
backend/            # NestJS (port 3000)
frontend-nextjs/    # Next.js (port 4200)
```

## Rules

- **TypeScript mandatory** in `backend/` and `frontend-nextjs/` — no plain `.js`.
- **Config via `.env`** at repo root (ports, secrets, db url).
- **Each app is independent** (no monorepo workspace yet). Run commands inside each directory.
- **ESLint + Prettier** for linting and formatting.
- **Jest** for testing (both frontend and backend).

## Commands

| Action | Command |
|---|---|
| Install all | `cd backend && bun install && cd ../frontend-nextjs && bun install` |
| Dev api | `cd backend && bun run start:dev` |
| Dev web | `cd frontend-nextjs && bun run dev` |
| Build api | `cd backend && bun run build` |
| Build web | `cd frontend-nextjs && bun run build` |
| Docker up | `cd backend && docker compose up -d` |
| Docker down | `cd backend && docker compose down` |
| Test api | `cd backend && bun run test` |
| Lint api | `cd backend && bun run lint` |
| Lint web | `cd frontend-nextjs && bun run lint` |
| Format api | `cd backend && bun run format` |

## Default ports

| Service | Port |
|---|---|
| Web (Next.js) | 4200 |
| API (NestJS) | 3000 |
| PostgreSQL | 5432 |

All configurable via `.env`.

## Project Progress

### Backend (NestJS) — Complete
- **Auth module** — JWT/Passport, login/register/profile, JwtAuthGuard, AdminGuard, LocalAuthGuard
- **Rol module** — CRUD, `id_rol` PK, exports `TypeOrmModule`
- **Usuarios module** — CRUD, UUID PK, bcrypt, login attempts, reset token
- **DatosPaciente module** — `id` (int auto_increment PK), `id_num_historia` (uuid unique) — **Option C: surrogate + business key**
- **HistoriaFamiliar module** — `id` (int PK), `@ManyToOne` → `datos_paciente.id`, `nom_ape`, `parentesco`, `enfermedad`
- **DatosMaternos module** — PK `cedula` (varchar12), `@PrimaryColumn`, int fields with defaults
- **Enfermedades module** — `id` (int PK), `@ManyToOne` → datos_paciente, text fields
- **NacimientoDesarrollo module** — `id` (int PK), `@ManyToOne` → datos_paciente, 21+ fields
- **InfoVacuna module** — `id` (int PK), `vacuna` (varchar30 unique) — lookup table
- **DatosVacuna module** — `id` (int PK), two `@ManyToOne` FKs (paciente + vacuna), dose tracking
- **ExamenFisico module** — `id` (int PK), `@ManyToOne` → datos_paciente, 26 text fields
- **TipoCita module** — entity, DTO, service, controller, module
- **Consultorio module** — entity, DTO, service, controller, module
- **Citas module** — entity, DTOs, service with overlap/duplicate validation, controller, module
  - Auto-confirm on create, 30min duration + 5min buffer, overlap validation by consultorio+date+time
  - Duplicate new patient validation by `cedula_representante`
  - Hours: 8:00-17:00 Mon-Fri
- **Seed system** — `seed.service.ts` with `run()` + `clearAllTables()` (truncates in FK order with `session_replication_role = replica`)
- **Seed data** — roles, usuarios, pacientes, maternos, historia_familiar, enfermedades, nacimiento_desarrollo, info_vacuna, datos_vacuna, examen_fisico, tipo_cita, consultorio, citas

### Frontend (Next.js 16) — Complete
- **Auth system** — TanStack Query v5, custom ThemeProvider (no next-themes), AuthProvider with JWT persistence
- **Auth pages** — `/login`, `/register` with mutations, profile fetch on mount
- **Layout** — Header with dropdown Nav (desktop + mobile), ThemeToggle (dynamic import, SSR false), Footer, 404 page
- **Usuarios CRUD** — `/usuarios` table with search, pagination, create/edit modal, delete dialog, admin guard
- **Navigation** — Dropdown menus with admin-only items, "Sistemas" at end (Usuarios, Roles, Info Vacunas)
- **Home dashboard** — Card grid linking to Pacientes, Citas, Vacunas
- **Pages** — `/pacientes`, `/pacientes/nuevo`, `/citas`, `/citas/nueva`, `/vacunas`, `/info-vacunas`, `/roles`, `/reportes` (all with auth guards, admin checks, responsive layouts)

## Key Decisions

- **Surrogate + Business Key (Option C)** for `datos_paciente`: `id` (int auto_increment PK) used as FK by all child tables; `id_num_historia` (uuid) as domain/business identifier visible to doctors
- **FK references use `datos_paciente.id`** (int), NOT `id_num_historia` (uuid) — all child tables follow this pattern
- **TypeORM `as any` cast** for relation-based FK creation: `{ paciente: { id: id_num_historia } as any }`
- **Seed order matters**: roles → usuarios → pacientes → maternos → historia_familiar → enfermedades → nacimiento_desarrollo → info_vacuna → datos_vacuna → examen_fisico → tipo_cita → consultorio → citas
- **clearAllTables** truncates in reverse FK dependency order with `session_replication_role = replica`
- **UUID generated manually** in service via `uuid` package (`v4 as uuidv4`)
- **AdminGuard** uses `UsuariosService` (not direct `@InjectRepository`)
- **RolModule exports `TypeOrmModule`** so other modules can access Rol entity via DI
- **Appointment overlap validation**: check `consultorio_id` + date + time with 5-min buffer; validate `cedula_representante` doesn't have pending appointment for new patients
- **Frontend ThemeProvider** — custom implementation using `useSyncExternalStore` for `mounted` check, avoids `next-themes` SSR script injection and hydration errors
- **Frontend AuthProvider** — initializes state from localStorage in `useEffect` after hydration, avoids SSR mismatch
- **Frontend ThemeToggle** — loaded via `dynamic(() => import('./ThemeToggle'), { ssr: false })` to prevent hydration mismatch
- **Frontend Nav** — uses `Fragment` keys to avoid duplicate key warnings; dropdown menus with click-outside close
- **Backend `app.module.ts`** — entities auto-discovered via `entities: [__dirname + '/**/*.entity{.ts,.js}']`
- **React Compiler** — strict `react-hooks/set-state-in-effect` rule; `eslint-disable` comments used where `setState` in `useEffect` is intentional (hydration patterns)

## Critical Context

- **TypeORM v1.0.0** — `@Column({ type: 'int', width: 2 })` syntax does NOT work; use `@Column('int', { default: 0 })`
- **Pre-existing lint errors** in `auth/`, `strategies/`, `rol/`, `usuarios/` are `@typescript-eslint/no-unsafe-*` and `no-unused-vars` — not introduced by new code
- **Backend seed** — `tipo_cita`, `consultorio`, `citas` entities added to `seed.module.ts` and `seed.service.ts`
- **Frontend** — removed Google Fonts CDN (Geist), uses system fonts to avoid network errors
- **Frontend `globals.css`** — explicit light/dark background colors to fix dark mode main content issue

## Relevant Files

- `backend/src/app.module.ts` — main module, registers all feature modules
- `backend/src/main.ts` — NestFactory bootstrap with CORS, Swagger, ValidationPipe
- `backend/.env` — DB_PORT=5432, PORT=3000, FRONT_URL=http://localhost:4200, JWT_SECRET
- `backend/docker-compose.yml` — PostgreSQL 14.3
- `backend/src/seed/seed.service.ts` — central seed orchestrator with clearAllTables
- `backend/src/seed/seed.module.ts` — imports all entity repos for seed
- `backend/src/seed/data/` — all `.seed.ts` files
- `backend/src/datos_paciente/entities/datos_paciente.entity.ts` — surrogate key pattern
- `backend/src/tipo_cita/`, `consultorio/`, `citas/` — completed modules
- `frontend-nextjs/src/app/layout.tsx` — RootLayout with providers, no Script tag
- `frontend-nextjs/src/providers/ThemeProvider.tsx` — custom ThemeProvider with `useSyncExternalStore`
- `frontend-nextjs/src/providers/AuthProvider.tsx` — JWT persistence + profile fetch
- `frontend-nextjs/src/components/layout/Header.tsx` — sticky header with dropdown Nav
- `frontend-nextjs/src/components/layout/Nav.tsx` — dropdown menus, admin filtering
- `frontend-nextjs/src/components/layout/ThemeToggle.tsx` — dynamic import, SSR false
- `frontend-nextjs/src/app/usuarios/page.tsx` — usuarios CRUD with TanStack Query
- `frontend-nextjs/src/app/page.tsx` — dashboard with navigation cards
- `frontend-nextjs/src/app/not-found.tsx` + `components/layout/NotFound.tsx` — 404 page
- `frontend-nextjs/.env` — PORT=4200, NEXT_PUBLIC_API_URL=http://localhost:3000

## Next Steps

1. Implement backend `roles` CRUD endpoints if not fully complete
2. Implement backend `pacientes` CRUD endpoints for `/pacientes` page
3. Implement backend `citas` availability endpoint for frontend
4. Implement backend `vacunas` CRUD endpoints
4. Implement backend `info_vacuna` CRUD endpoints
5. Implement backend `reportes` endpoints
6. Connect frontend pages to actual backend APIs (currently placeholders)
7. Add proper form validation and error handling on frontend
8. Add pagination and filtering to frontend tables
9. Add patient creation form with nested data (maternos, historia_familiar, etc.)