# Control Pacientes Pediátrico

Sistema de gestión de pacientes pediátricos. Permite registrar pacientes, llevar historias clínicas, control de vacunas, agendar citas médicas, generar reportes y administrar usuarios con permisos granulares por página.

---

## Stack

| Capa | Tecnología | Puerto |
|---|---|---|
| **Frontend** | Next.js 16 (TypeScript, App Router, Tailwind CSS v4, TanStack Query v5) | `:4200` |
| **Backend** | NestJS 11 (TypeScript, TypeORM v1, Passport JWT, Swagger) | `:3000` |
| **Base de datos** | PostgreSQL 14.3 | `:5432` |
| **Contenedor** | Docker 25 + Compose (solo BD) | — |
| **Package manager** | Bun | — |

---

## Estructura del proyecto

```
control_pacientes_pediatrico/
├── backend/                     # API REST (NestJS)
│   ├── src/
│   │   ├── auth/                # Autenticación JWT
│   │   ├── usuarios/            # CRUD de usuarios
│   │   ├── rol/                 # CRUD de roles
│   │   ├── datos_paciente/      # Pacientes
│   │   ├── datos_maternos/      # Datos maternos
│   │   ├── historia_familiar/   # Antecedentes familiares
│   │   ├── enfermedades/        # Enfermedades del paciente
│   │   ├── nacimiento_desarrollo/ # Nacimiento y desarrollo
│   │   ├── info_vacuna/         # Catálogo de vacunas
│   │   ├── datos_vacuna/        # Vacunas aplicadas
│   │   ├── examen_fisico/       # Examen físico
│   │   ├── tipo_cita/           # Tipos de cita
│   │   ├── consultorio/         # Consultorios
│   │   ├── citas/               # Citas médicas
│   │   ├── control_vista/       # Permisos por página
│   │   ├── reportes/            # Reportes y estadísticas
│   │   ├── backups/             # Exportación SQL
│   │   └── seed/                # Datos iniciales
│   └── docker-compose.yml       # PostgreSQL en contenedor
│
├── frontend-nextjs/             # Aplicación web (Next.js)
│   └── src/
│       ├── app/                 # 27 páginas (App Router)
│       ├── components/          # Componentes reutilizables
│       ├── hooks/               # Custom hooks (TanStack Query)
│       ├── providers/           # Auth, Theme, Query providers
│       ├── lib/                 # Cliente HTTP (apiFetch)
│       └── types/               # Tipos TypeScript
│
└── info/                        # Documentación técnica
    ├── backend/                 # Docker, JWT, Seed, Backups, Swagger,
    │                            # CORS, TypeORM, Endpoints, Arquitectura,
    │                            # Variables de entorno, Validación, Control de Vistas
    ├── frontend/                # Páginas, Providers, Auth, API, Componentes,
    │                            # Tailwind, Env, TanStack Query, Control de Vistas
    └── prompts/                 # Prompts reutilizables para IA
        └── control-vistas.md    # Sistema de permisos por página
```

---

## Requisitos

- [Bun](https://bun.sh/) ≥ 1.2
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (para PostgreSQL)
- Node.js ≥ 20 (opcional, si no usas Bun)

---

## Inicio rápido

```bash
# 1. Clonar e ir al directorio
cd control_pacientes_pediatrico

# 2. Iniciar PostgreSQL
cd backend && docker compose up -d

# 3. Instalar dependencias de backend
bun install

# 4. Iniciar backend (puerto 3000)
bun run start:dev

# 5. En otra terminal: instalar dependencias de frontend
cd ../frontend-nextjs && bun install

# 6. Iniciar frontend (puerto 4200)
bun run dev
```

Una vez corriendo:
- **Frontend:** http://localhost:4200
- **API:** http://localhost:3000/api
- **Swagger:** http://localhost:3000/api/docs

---

## Seed (datos iniciales)

```bash
# Poblar la BD con datos de demostración
curl -X POST http://localhost:3000/api/seed

# Limpiar todos los datos
curl -X DELETE http://localhost:3000/api/seed
```

### Usuarios de prueba

| Usuario | Contraseña | Rol |
|---|---|---|
| `admin` | `admin123` | Administrador |
| `tecnico1` | `admin123` | Doctor |
| `operador1` | `admin123` | Secretaria |

---

## Comandos principales

```bash
# Backend
cd backend
bun run start:dev       # Desarrollo con watch
bun run build           # Compilar a JS
bun run lint            # ESLint
bun run test            # Jest
docker compose up -d    # Iniciar PostgreSQL
docker compose down     # Detener PostgreSQL

# Frontend
cd frontend-nextjs
bun run dev             # Desarrollo (puerto 4200)
bun run build           # Build de producción
bun run lint            # ESLint
```

---

## Documentación

La carpeta `info/` contiene documentación detallada de cada componente:

### Backend

| Archivo | Descripción |
|---|---|
| `info/backend/docker/docker.md` | PostgreSQL en Docker, docker-compose, troubleshooting |
| `info/backend/jwt/jwt.md` | Autenticación JWT, estrategias Passport, guards |
| `info/backend/seed/seed.md` | Sistema de seed, orden de inserción, datos iniciales |
| `info/backend/backups/backups.md` | Exportación SQL desde la API |
| `info/backend/swagger/swagger.md` | Documentación interactiva de la API |
| `info/backend/cors/cors.md` | Configuración CORS |
| `info/backend/typeorm/typeorm.md` | Entidades, relaciones, patrón surrogate + business key |
| `info/backend/endpoints/endpoints.md` | Catálogo completo de 84 endpoints |
| `info/backend/architecture/architecture.md` | Estructura de directorios, dependencias entre módulos |
| `info/backend/env/env.md` | Variables de entorno |
| `info/backend/validation/validation.md` | DTOs, ValidationPipe, class-validator |
| `info/backend/control-vistas/control-vistas.md` | Sistema de permisos por página |

### Frontend

| Archivo | Descripción |
|---|---|
| `info/frontend/pages/pages.md` | Catálogo de las 27 rutas |
| `info/frontend/providers/providers.md` | ThemeProvider, AuthProvider, QueryProvider |
| `info/frontend/auth/auth.md` | Autenticación, guards, login/register |
| `info/frontend/api/api.md` | apiFetch, TanStack Query, patrones de llamada |
| `info/frontend/components/components.md` | Componentes reutilizables |
| `info/frontend/tailwind/tailwind.md` | Tailwind CSS v4, dark mode, print styles |
| `info/frontend/env/env.md` | Variables de entorno del frontend |
| `info/frontend/tanstack/tanstack.md` | TanStack Query v5, hooks, invalidación |
| `info/frontend/control-vistas/control-vistas.md` | Consumo de permisos por página |

### Prompts reutilizables

| Archivo | Descripción |
|---|---|
| `info/prompts/control-vistas.md` | Sistema de permisos granulares (listo para implementar en otros proyectos) |

---

## Módulos del backend (17)

| Módulo | Descripción |
|---|---|
| Auth | JWT, login/register/profile, LocalStrategy, JwtStrategy |
| Usuarios | CRUD con UUID, bcrypt, intentos de login, reset token |
| Roles | CRUD, 3 roles: Administrador, Doctor, Secretaria |
| DatosPaciente | Pacientes con surrogate PK (int) + business key (uuid) |
| DatosMaternos | PK natural por cédula, datos obstétricos |
| HistoriaFamiliar | Antecedentes familiares por paciente |
| Enfermedades | Enfermedades, tratamientos, medicamentos |
| NacimientoDesarrollo | 20+ campos de parto y desarrollo infantil |
| InfoVacuna | Catálogo de vacunas (15 vacunas del esquema regular) |
| DatosVacuna | Vacunas aplicadas por paciente (dosis 1-3 + refuerzo) |
| ExamenFisico | 26 campos de exploración física |
| TipoCita | Tipos de cita con duración configurable |
| Consultorio | Consultorios con estado activo/inactivo |
| Citas | Agenda con validación de solapamiento, auto-confirmación |
| ControlVista | Permisos granulares por página y rol |
| Reportes | Estadísticas: edad, citas por mes, vacunas, general |
| Backups | Exportación SQL de tablas seleccionadas |

---

## Páginas del frontend (27)

| Ruta | Descripción |
|---|---|
| `/` | Dashboard con tarjetas de acceso rápido |
| `/login`, `/register` | Autenticación |
| `/pacientes` | Lista de pacientes con búsqueda |
| `/pacientes/nuevo` | Crear paciente |
| `/pacientes/[id]/*` | Control del paciente (7 submódulos clínicos) |
| `/citas`, `/citas/nueva` | Agenda y creación de citas |
| `/vacunas` | Control general de vacunación |
| `/info-vacunas` | Catálogo de vacunas (admin) |
| `/usuarios`, `/roles` | Administración de usuarios y roles (admin) |
| `/consultorio`, `/tipo-citas` | Catálogos (admin) |
| `/backups` | Exportación de BD (admin) |
| `/control-vistas` | Permisos por página (admin) |
| `/reportes/*` | 4 reportes con exportación |

---

## Licencia

MIT
