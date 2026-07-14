# Páginas — Catálogo Completo de Rutas

## 1. Convenciones

- **Framework:** Next.js 16 App Router
- **Todas las páginas** son `'use client'`
- **Auth guard:** Cada página verifica `isAuthenticated` en `useEffect` y redirige a `/login` si no autenticado
- **Admin guard:** Algunas páginas adicionalmente verifican `rol === 'Administrador'` y muestran "Acceso denegado"
- **Loading state:** Mientras auth carga, muestran spinner
- **API calls:** Mediante `apiFetch<T>()` con fetch directo en páginas simples, o hooks TanStack Query en páginas CRUD

---

## 2. Dashboard

### `/` — Home

| Propiedad | Descripción |
|---|---|
| Auth guard | Sí, redirige a `/login` |
| Admin check | Muestra sección "Sistemas (Admin)" si es admin |
| Datos | Saludo `Bienvenido, {user.nombre}` |
| Cards | Pacientes, Citas, Vacunas, Info Vacunas + Admin: Usuarios, Roles, Reportes |
| API calls | Ninguna (solo auth context) |

---

## 3. Autenticación

### `/login`

| Propiedad | Descripción |
|---|---|
| Auth guard | Redirige a `/` si ya autenticado |
| Componente | `<LoginForm />` |
| Campos | username, password + toggle show/hide |
| Submit | `useLogin()` mutation → `POST /api/auth/login` |
| Éxito | Redirige a `/` |

### `/register`

| Propiedad | Descripción |
|---|---|
| Auth guard | Redirige a `/` si ya autenticado |
| Componente | `<RegisterForm />` |
| Campos | nombre, apellido, email, username, password, phone_number |
| Submit | `useRegister()` mutation → `POST /api/auth/register` |
| Éxito | Redirige a `/` |

---

## 4. Pacientes

### `/pacientes` — Lista

| Propiedad | Descripción |
|---|---|
| Auth guard | Sí |
| Datos | `GET /api/datos-paciente` → `Paciente[]` |
| Búsqueda | Client-side por nombre, apellido, cédula, UUID, ID |
| Tabla | ID, Nombre, Fecha nac., Cédula rep., Acción (Control) |
| Click fila | Navega a `/pacientes/{id_num_historia}` |
| Botón | "Nuevo paciente" → `/pacientes/nuevo` |

### `/pacientes/nuevo` — Crear

| Propiedad | Descripción |
|---|---|
| Auth guard | Sí |
| Formulario | nombres*, apellidos*, fecha_nacimiento*, lugar_nacimiento*, obstetra, cedula_representante*, cedula_madre* |
| Submit | `POST /api/datos-paciente` |
| Éxito | Redirige a `/pacientes/{id_num_historia}` |

### `/pacientes/[id_num_historia]` — Detalle / Control

| Propiedad | Descripción |
|---|---|
| Auth guard | Sí |
| Datos | `GET /api/datos-paciente/by-historia/{id_num_historia}` |
| Info paciente | ID, UUID, nombres, apellidos, fecha nac., lugar nac., obstetra, cédulas, created_at |
| Módulos clínicos | 7 cards: Datos Maternos, Historia Familiar, Enfermedades, Nacimiento y Desarrollo, Examen Físico, Vacunas, Citas |
| Acción rápida | Mini-formulario "Nueva cita": tipo_cita, consultorio, fecha, hora |

### `/pacientes/[id_num_historia]/maternos` — Datos Maternos

| Propiedad | Descripción |
|---|---|
| CRUD | Crear/editar por cédula_madre (PK natural) |
| Campos | cedula, nombres, apellidos, gesta, para, cesaria, abortos, obitos, hijos |
| API | `GET/POST/PATCH /api/datos-maternos/{cedula}` |

### `/pacientes/[id_num_historia]/historia-familiar` — Historia Familiar

| Propiedad | Descripción |
|---|---|
| CRUD | Crear, editar, eliminar |
| Campos | nom_ape, parentesco, enfermedad |
| API | `GET/POST/PATCH/DELETE /api/historia-familiar` |

### `/pacientes/[id_num_historia]/enfermedades` — Enfermedades

| Propiedad | Descripción |
|---|---|
| CRUD | Crear, editar, eliminar |
| Campos | enfermedad, tratamiento, medicamento, observacion |
| API | `GET/POST/PATCH/DELETE /api/enfermedades` |

### `/pacientes/[id_num_historia]/nacimiento-desarrollo` — Nacimiento y Desarrollo

| Propiedad | Descripción |
|---|---|
| CRUD | Crear, editar, eliminar |
| Campos | 20+ campos (termino, condicion_nacimiento, cianosis, convulciones, ictericia, apgar_2, parto, peso_nacer, talla_nacer, alimentacion, etc.) |
| API | `GET/POST/PATCH/DELETE /api/nacimiento-desarrollo` |

### `/pacientes/[id_num_historia]/examen-fisico` — Examen Físico

| Propiedad | Descripción |
|---|---|
| CRUD | Crear, editar, eliminar |
| Campos | 26 campos (peso, talla, cirf_cef, temperatura, pulso_ppm, freq_respiratoria + 20 opcionales) |
| API | `GET/POST/PATCH/DELETE /api/examen-fisico` |

### `/pacientes/[id_num_historia]/vacunas` — Vacunas del Paciente

| Propiedad | Descripción |
|---|---|
| CRUD | Crear, editar, eliminar |
| Datos | Tabla de vacunas × dosis (dosis1, dosis2, dosis3, refuerzo) |
| API | `GET/POST/PATCH/DELETE /api/datos-vacuna` + `GET /api/info-vacuna` |
| Extras | Botones Print / PDF |

### `/pacientes/[id_num_historia]/citas` — Citas del Paciente

| Propiedad | Descripción |
|---|---|
| Lectura | Lista de citas del paciente con estado |
| API | `GET /api/citas/paciente/{id}` |

---

## 5. Citas

### `/citas` — Agenda

| Propiedad | Descripción |
|---|---|
| Auth guard | Sí |
| Datos | `GET /api/citas` |
| Búsqueda | Por nombre de paciente, cédula, ID |
| Filtro | Por estado: todas, confirmada, pendiente, completada, cancelada |
| Tabla | ID, Fecha, Hora, Paciente, Tipo, Consultorio, Estado (badge coloreado), Acciones |
| Acciones | Editar, Eliminar (con diálogo de confirmación) |

### `/citas/nueva` — Crear Cita

| Propiedad | Descripción |
|---|---|
| Auth guard | Sí |
| Búsqueda paciente | Por nombre o cédula (`GET /api/datos-paciente`) |
| Selects | tipo_cita (`GET /api/tipo-cita`), consultorio (`GET /api/consultorio`) |
| Fecha | Date picker |
| Hora | Selector de horarios con disponibilidad en tiempo real (`GET /api/citas/disponibilidad`) |
| Campos extra | motivo, observaciones |
| Submit | `POST /api/citas` |

---

## 6. Vacunas

### `/vacunas` — Control General

| Propiedad | Descripción |
|---|---|
| Auth guard | Sí |
| Stats | Total pacientes, Dosis aplicadas, Con vacunas |
| Tabla | Por paciente con checkmarks de vacunas (✓/○) |
| Búsqueda | Por nombre de paciente |
| Extras | Botones Print / PDF |

### `/info-vacunas` — Catálogo (Admin)

| Propiedad | Descripción |
|---|---|
| Auth guard | Sí + Admin |
| CRUD | Crear, editar, eliminar |
| Campos | vacuna, descripcion, edad_recomendada |
| API | `GET/POST/PATCH/DELETE /api/info-vacuna` |

---

## 7. Administración

### `/usuarios` — Usuarios (Admin)

| Propiedad | Descripción |
|---|---|
| Auth guard | Sí + Admin (si no admin: "Acceso denegado") |
| Componentes | `<UsuariosTable>`, `<UsuarioForm>` (modal), `<DeleteUsuarioDialog>` |
| Hook | `useUsuarios(page, limit)` → paginado |
| API | `GET/POST/PATCH/DELETE /api/usuarios` |
| Campos | nombre, apellido, email, username, password, phone_number, rol, is_active, is_verified |

### `/roles` — Roles (Admin)

| Propiedad | Descripción |
|---|---|
| Auth guard | Sí + Admin |
| CRUD | Crear, editar, eliminar |
| Campos | rol_user |
| API | `GET/POST/PATCH/DELETE /api/roles` |

### `/consultorio` — Consultorios (Admin)

| Propiedad | Descripción |
|---|---|
| Auth guard | Sí + Admin |
| CRUD | Crear, editar, eliminar |
| Campos | nombre, descripcion, activo |
| API | `GET/POST/PATCH/DELETE /api/consultorio` |

### `/tipo-citas` — Tipo de Citas (Admin)

| Propiedad | Descripción |
|---|---|
| Auth guard | Sí + Admin |
| CRUD | Crear, editar, eliminar |
| Campos | nombre, descripcion, duracion_minutos |
| API | `GET/POST/PATCH/DELETE /api/tipo-cita` |

### `/backups` — Backups (Admin)

| Propiedad | Descripción |
|---|---|
| Auth guard | Sí + Admin |
| Datos | `GET /api/backups/tables` → checkboxes |
| Acción | "Descargar SQL" (POST → .sql) o "Descargar ZIP" (JSZip, un .sql por tabla) |
| API | `POST /api/backups/export` |

### `/control-vistas` — Control de Vistas (Admin)

| Propiedad | Descripción |
|---|---|
| Auth guard | Sí + Admin |
| UI | Matriz roles × páginas con toggles |
| Datos | `GET /api/control-vista` |
| Acción | Bulk save via `PATCH /api/control-vista/bulk` |

---

## 8. Reportes

### `/reportes` — Dashboard

| Propiedad | Descripción |
|---|---|
| Auth guard | Sí |
| Cards | 4 tipos: Pacientes por edad, Citas por mes, Vacunas aplicadas, Estadísticas generales |

### `/reportes/edad` — Pacientes por Edad

| Propiedad | Descripción |
|---|---|
| API | `GET /api/reportes/edad` |
| UI | Tabla: rango etario × cantidad |
| Extras | Print / PDF |

### `/reportes/citas` — Citas por Mes

| Propiedad | Descripción |
|---|---|
| API | `GET /api/reportes/citas` |
| UI | Tabla: mes × cantidad de citas |
| Extras | Print / PDF |

### `/reportes/vacunas` — Vacunas Aplicadas

| Propiedad | Descripción |
|---|---|
| API | `GET /api/reportes/vacunas` |
| UI | Tabla: vacuna × dosis1 × dosis2 × dosis3 × refuerzo |
| Extras | Print / PDF |

### `/reportes/general` — Estadísticas Generales

| Propiedad | Descripción |
|---|---|
| API | `GET /api/reportes/general` |
| UI | Cards: pacientes, citas, vacunas, consultorios, tipo_cita, usuarios, roles + citas por estado |
| Extras | Print / PDF |

---

## 9. 404

### `/not-found`

| Propiedad | Descripción |
|---|---|
| Componente | `<NotFound />` |
| UI | "404" grande, mensaje, botón "Volver al inicio" |

---

## 10. Resumen

| Ruta | Auth | Admin | API Calls |
|---|---|---|---|
| `/` | ✓ | — | — |
| `/login` | — | — | `POST /auth/login` |
| `/register` | — | — | `POST /auth/register` |
| `/pacientes` | ✓ | — | `GET /datos-paciente` |
| `/pacientes/nuevo` | ✓ | — | `POST /datos-paciente` |
| `/pacientes/[id]` | ✓ | — | `GET /datos-paciente/by-historia/{id}` |
| `/pacientes/[id]/maternos` | ✓ | — | CRUD `/datos-maternos` |
| `/pacientes/[id]/historia-familiar` | ✓ | — | CRUD `/historia-familiar` |
| `/pacientes/[id]/enfermedades` | ✓ | — | CRUD `/enfermedades` |
| `/pacientes/[id]/nacimiento-desarrollo` | ✓ | — | CRUD `/nacimiento-desarrollo` |
| `/pacientes/[id]/examen-fisico` | ✓ | — | CRUD `/examen-fisico` |
| `/pacientes/[id]/vacunas` | ✓ | — | CRUD `/datos-vacuna` |
| `/pacientes/[id]/citas` | ✓ | — | `GET /citas/paciente/{id}` |
| `/citas` | ✓ | — | `GET /citas` |
| `/citas/nueva` | ✓ | — | `GET /citas/disponibilidad`, `POST /citas` |
| `/vacunas` | ✓ | — | `GET /datos-vacuna`, `/info-vacuna`, `/datos-paciente` |
| `/info-vacunas` | ✓ | ✓ | CRUD `/info-vacuna` |
| `/usuarios` | ✓ | ✓ | CRUD `/usuarios` (paginado) |
| `/roles` | ✓ | ✓ | CRUD `/roles` |
| `/consultorio` | ✓ | ✓ | CRUD `/consultorio` |
| `/tipo-citas` | ✓ | ✓ | CRUD `/tipo-cita` |
| `/backups` | ✓ | ✓ | `GET /backups/tables`, `POST /backups/export` |
| `/control-vistas` | ✓ | ✓ | `GET /control-vista`, `PATCH /control-vista/bulk` |
| `/reportes` | ✓ | — | — |
| `/reportes/edad` | ✓ | — | `GET /reportes/edad` |
| `/reportes/citas` | ✓ | — | `GET /reportes/citas` |
| `/reportes/vacunas` | ✓ | — | `GET /reportes/vacunas` |
| `/reportes/general` | ✓ | — | `GET /reportes/general` |

*Documento generado para el proyecto Control Pacientes Pediátrico.*
