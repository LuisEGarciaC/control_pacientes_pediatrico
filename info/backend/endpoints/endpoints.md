# Endpoints — Catálogo Completo de la API

## 1. Convenciones

- **Base URL:** `http://localhost:3000/api`
- **Prefijo global:** `/api` (configurable via `GLOBAL_PREFIX` en `.env`)
- **Autenticación:** `Authorization: Bearer <token>` (JWT)
- **Respuestas:** JSON, códigos HTTP estándar
- **Errores:** `{ message: string, statusCode: number, error?: string }`

---

## 2. Autenticación

**`@Controller('auth')`**

| Método | Ruta | Guards | Body | Respuesta |
|---|---|---|---|---|
| `POST` | `/auth/login` | `LocalAuthGuard` | `{ username, password }` | `{ access_token, user }` |
| `POST` | `/auth/register` | — | `{ nombre, apellido, email, password, username, phone_number? }` | `{ access_token, user }` |
| `GET` | `/auth/profile` | `JwtAuthGuard` | — | `{ id, username, email, id_rol }` |

---

## 3. Usuarios

**`@Controller('usuarios')`**

| Método | Ruta | Guards | Body / Query | Respuesta |
|---|---|---|---|---|
| `POST` | `/usuarios` | `JwtAuthGuard, AdminGuard` | `CreateUsuarioDto` | Usuario creado |
| `GET` | `/usuarios` | `JwtAuthGuard, AdminGuard` | `?page=&limit=` | `{ data[], total, page, limit, totalPages }` |
| `GET` | `/usuarios/:id` | `JwtAuthGuard` | — | Usuario por UUID |
| `PATCH` | `/usuarios/:id` | `JwtAuthGuard, AdminGuard` | `UpdateUsuarioDto` | Usuario actualizado |
| `DELETE` | `/usuarios/:id` | `JwtAuthGuard, AdminGuard` | — | Confirmación |
| `POST` | `/usuarios/:id/reset-token` | `JwtAuthGuard, AdminGuard` | `{ horas_expiracion }` | Token generado |
| `POST` | `/usuarios/reset-password` | — | `{ reset_token, new_password }` | Contraseña restablecida |

---

## 4. Roles

**`@Controller('roles')`** — Sin guards

| Método | Ruta | Body | Respuesta |
|---|---|---|---|
| `POST` | `/roles` | `{ rol_user }` | Rol creado |
| `GET` | `/roles` | — | `[{ id_rol, nombre, _count: { usuarios } }]` |
| `GET` | `/roles/:id` | — | Rol por ID |
| `PATCH` | `/roles/:id` | `UpdateRolDto` | Rol actualizado |
| `DELETE` | `/roles/:id` | — | Confirmación |

---

## 5. Datos Paciente

**`@Controller('datos-paciente')`**

| Método | Ruta | Guards | Body / Param | Respuesta |
|---|---|---|---|---|
| `POST` | `/datos-paciente` | `JwtAuthGuard` | `CreateDatosPacienteDto` | Paciente creado con UUID |
| `GET` | `/datos-paciente` | `JwtAuthGuard` | — | Todos los pacientes |
| `GET` | `/datos-paciente/by-historia/:id_num_historia` | `JwtAuthGuard` | — | Paciente por UUID |
| `GET` | `/datos-paciente/by-cedula/:cedula` | `JwtAuthGuard` | — | Paciente por cédula del representante |
| `GET` | `/datos-paciente/:id` | `JwtAuthGuard` | — | Paciente por ID int |
| `PATCH` | `/datos-paciente/:id` | `JwtAuthGuard` | `UpdateDatosPacienteDto` | Paciente actualizado |
| `DELETE` | `/datos-paciente/:id` | `JwtAuthGuard` | — | Confirmación |

---

## 6. Datos Maternos

**`@Controller('datos-maternos')`**

| Método | Ruta | Guards | Body / Param | Respuesta |
|---|---|---|---|---|
| `POST` | `/datos-maternos` | `JwtAuthGuard` | `CreateDatosMaternoDto` | Registro materno creado |
| `GET` | `/datos-maternos` | `JwtAuthGuard` | — | Todos los registros |
| `GET` | `/datos-maternos/:cedula` | `JwtAuthGuard` | — | Registro por cédula (PK natural) |
| `PATCH` | `/datos-maternos/:cedula` | `JwtAuthGuard` | `UpdateDatosMaternoDto` | Registro actualizado |
| `DELETE` | `/datos-maternos/:cedula` | `JwtAuthGuard` | — | Confirmación |

---

## 7. Historia Familiar

**`@Controller('historia-familiar')`**

| Método | Ruta | Guards | Body / Query | Respuesta |
|---|---|---|---|---|
| `POST` | `/historia-familiar` | `JwtAuthGuard` | `CreateHistoriaFamiliarDto` | Registro creado |
| `GET` | `/historia-familiar` | `JwtAuthGuard` | `?id_num_historia=` | Lista (filtrado opcional) |
| `GET` | `/historia-familiar/:id` | `JwtAuthGuard` | — | Registro por ID |
| `PATCH` | `/historia-familiar/:id` | `JwtAuthGuard` | `UpdateHistoriaFamiliarDto` | Registro actualizado |
| `DELETE` | `/historia-familiar/:id` | `JwtAuthGuard` | — | Confirmación |

---

## 8. Enfermedades

**`@Controller('enfermedades')`**

| Método | Ruta | Guards | Body / Query | Respuesta |
|---|---|---|---|---|
| `POST` | `/enfermedades` | `JwtAuthGuard` | `CreateEnfermedadDto` | Registro creado |
| `GET` | `/enfermedades` | `JwtAuthGuard` | `?id_num_historia=` | Lista (filtrado opcional) |
| `GET` | `/enfermedades/:id` | `JwtAuthGuard` | — | Registro por ID |
| `PATCH` | `/enfermedades/:id` | `JwtAuthGuard` | `UpdateEnfermedadDto` | Registro actualizado |
| `DELETE` | `/enfermedades/:id` | `JwtAuthGuard` | — | Confirmación |

---

## 9. Nacimiento / Desarrollo

**`@Controller('nacimiento-desarrollo')`**

| Método | Ruta | Guards | Body / Query | Respuesta |
|---|---|---|---|---|
| `POST` | `/nacimiento-desarrollo` | `JwtAuthGuard` | `CreateNacimientoDesarrolloDto` | Registro creado |
| `GET` | `/nacimiento-desarrollo` | `JwtAuthGuard` | `?num_historia=` | Lista (filtrado opcional) |
| `GET` | `/nacimiento-desarrollo/:id` | `JwtAuthGuard` | — | Registro por ID |
| `PATCH` | `/nacimiento-desarrollo/:id` | `JwtAuthGuard` | `UpdateNacimientoDesarrolloDto` | Registro actualizado |
| `DELETE` | `/nacimiento-desarrollo/:id` | `JwtAuthGuard` | — | Confirmación |

---

## 10. Info Vacuna (Catálogo)

**`@Controller('info-vacuna')`**

| Método | Ruta | Guards | Body | Respuesta |
|---|---|---|---|---|
| `POST` | `/info-vacuna` | `JwtAuthGuard` | `CreateInfoVacunaDto` | Vacuna creada |
| `GET` | `/info-vacuna` | `JwtAuthGuard` | — | Todas las vacunas |
| `GET` | `/info-vacuna/:id` | `JwtAuthGuard` | — | Vacuna por ID |
| `PATCH` | `/info-vacuna/:id` | `JwtAuthGuard` | `UpdateInfoVacunaDto` | Vacuna actualizada |
| `DELETE` | `/info-vacuna/:id` | `JwtAuthGuard` | — | Confirmación |

---

## 11. Datos Vacuna (Vacunas del paciente)

**`@Controller('datos-vacuna')`**

| Método | Ruta | Guards | Body / Query | Respuesta |
|---|---|---|---|---|
| `POST` | `/datos-vacuna` | `JwtAuthGuard` | `CreateDatosVacunaDto` | Registro creado |
| `GET` | `/datos-vacuna` | `JwtAuthGuard` | `?id_num_historia=` | Lista (filtrado opcional) |
| `GET` | `/datos-vacuna/:id` | `JwtAuthGuard` | — | Registro por ID |
| `PATCH` | `/datos-vacuna/:id` | `JwtAuthGuard` | `UpdateDatosVacunaDto` | Registro actualizado |
| `DELETE` | `/datos-vacuna/:id` | `JwtAuthGuard` | — | Confirmación |

---

## 12. Examen Físico

**`@Controller('examen-fisico')`**

| Método | Ruta | Guards | Body / Query | Respuesta |
|---|---|---|---|---|
| `POST` | `/examen-fisico` | `JwtAuthGuard` | `CreateExamenFisicoDto` | Registro creado |
| `GET` | `/examen-fisico` | `JwtAuthGuard` | `?id_num_historia=` | Lista (filtrado opcional) |
| `GET` | `/examen-fisico/:id` | `JwtAuthGuard` | — | Registro por ID |
| `PATCH` | `/examen-fisico/:id` | `JwtAuthGuard` | `UpdateExamenFisicoDto` | Registro actualizado |
| `DELETE` | `/examen-fisico/:id` | `JwtAuthGuard` | — | Confirmación |

---

## 13. Tipo Cita

**`@Controller('tipo-cita')`**

| Método | Ruta | Guards | Body | Respuesta |
|---|---|---|---|---|
| `POST` | `/tipo-cita` | `JwtAuthGuard` | `CreateTipoCitaDto` | Tipo creado |
| `GET` | `/tipo-cita` | `JwtAuthGuard` | — | Todos los tipos |
| `GET` | `/tipo-cita/:id` | `JwtAuthGuard` | — | Tipo por ID |
| `PATCH` | `/tipo-cita/:id` | `JwtAuthGuard` | `UpdateTipoCitaDto` | Tipo actualizado |
| `DELETE` | `/tipo-cita/:id` | `JwtAuthGuard` | — | Confirmación |

---

## 14. Consultorio

**`@Controller('consultorio')`**

| Método | Ruta | Guards | Body | Respuesta |
|---|---|---|---|---|
| `POST` | `/consultorio` | `JwtAuthGuard` | `CreateConsultorioDto` | Consultorio creado |
| `GET` | `/consultorio` | `JwtAuthGuard` | — | Todos los consultorios |
| `GET` | `/consultorio/:id` | `JwtAuthGuard` | — | Consultorio por ID |
| `PATCH` | `/consultorio/:id` | `JwtAuthGuard` | `UpdateConsultorioDto` | Consultorio actualizado |
| `DELETE` | `/consultorio/:id` | `JwtAuthGuard` | — | Confirmación |

---

## 15. Citas

**`@Controller('citas')`**

| Método | Ruta | Guards | Body / Query | Respuesta |
|---|---|---|---|---|
| `POST` | `/citas` | `JwtAuthGuard` | `CreateCitaDto` | Cita creada y auto-confirmada |
| `GET` | `/citas` | `JwtAuthGuard` | — | Todas las citas |
| `GET` | `/citas/disponibilidad` | `JwtAuthGuard` | `?fecha=&consultorio_id=` | Horarios ocupados para el día/consultorio |
| `GET` | `/citas/fecha/:fecha` | `JwtAuthGuard` | — | Citas por fecha |
| `GET` | `/citas/paciente/:paciente_id` | `JwtAuthGuard` | — | Citas por ID de paciente |
| `GET` | `/citas/:id` | `JwtAuthGuard` | — | Cita por ID |
| `PATCH` | `/citas/:id` | `JwtAuthGuard` | `UpdateCitaDto` | Cita actualizada |
| `DELETE` | `/citas/:id` | `JwtAuthGuard` | — | Confirmación |

### Validaciones de citas

- **Auto-confirmación** al crear (estado = `confirmada`)
- **Duración**: 30 min por defecto + 5 min de buffer
- **Solapamiento**: validado por `consultorio_id` + `fecha` + `hora_inicio`
- **Horario**: 8:00-17:00, lunes a viernes
- **Paciente nuevo**: permite crear cita para paciente sin registro (`paciente_id` null + datos del representante)

---

## 16. Control de Vistas

**`@Controller('control-vista')`**

| Método | Ruta | Guards | Body | Respuesta |
|---|---|---|---|---|
| `POST` | `/control-vista` | `JwtAuthGuard` | `CreateControlVistaDto` | Permiso creado |
| `GET` | `/control-vista` | `JwtAuthGuard` | — | Todos los permisos |
| `GET` | `/control-vista/rol/:rolId` | `JwtAuthGuard` | — | Permisos por rol |
| `PATCH` | `/control-vista/bulk` | `JwtAuthGuard` | `[{ id, visible }]` | Permisos actualizados en masa |
| `PATCH` | `/control-vista/:id` | `JwtAuthGuard` | `UpdateControlVistaDto` | Permiso actualizado |
| `DELETE` | `/control-vista/:id` | `JwtAuthGuard` | — | Confirmación |

---

## 17. Reportes

**`@Controller('reportes')`** — Sin entity propia, usa repositorios directos

| Método | Ruta | Guards | Respuesta |
|---|---|---|---|
| `GET` | `/reportes/general` | `JwtAuthGuard` | Estadísticas generales (contadores + citas por estado) |
| `GET` | `/reportes/edad` | `JwtAuthGuard` | Pacientes agrupados por rango etario (0-1, 2-3, 4-5, 6-8, 9-11, 12-14, 15-17 años) |
| `GET` | `/reportes/citas` | `JwtAuthGuard` | Citas agrupadas por mes (`TO_CHAR(fecha, 'YYYY-MM')`) |
| `GET` | `/reportes/vacunas` | `JwtAuthGuard` | Vacunas aplicadas por tipo, con desglose de dosis 1/2/3/refuerzo |

---

## 18. Backups

**`@Controller('backups')`** — Sin entity propia, usa `DataSource` directo

| Método | Ruta | Guards | Body | Respuesta |
|---|---|---|---|---|
| `GET` | `/backups/tables` | `JwtAuthGuard` | — | `["citas", "consultorio", ...]` |
| `POST` | `/backups/export` | `JwtAuthGuard` | `{ tables: string[] }` | Archivo `.sql` descargable |

---

## 19. Seed

**`@Controller('seed')`** — Sin guards (accesible públicamente)

| Método | Ruta | Acción |
|---|---|---|
| `POST` | `/seed` | Ejecuta seed con datos iniciales |
| `DELETE` | `/seed` | Limpia todas las tablas (truncate en orden FK) |

---

## 20. Resumen de Guards por controlador

| Controlador | Guard general | Excepciones |
|---|---|---|
| `auth` | — | `login` → LocalAuthGuard, `profile` → JwtAuthGuard |
| `usuarios` | — | CRUD → JwtAuthGuard+AdminGuard, `:id` → JwtAuthGuard, `reset-password` → público |
| `roles` | — | **Público** (sin guard) |
| `seed` | — | **Público** (sin guard) |
| Todos los demás | `JwtAuthGuard` | — |

---

## 21. Resumen de rutas por módulo

| Módulo | # Endpoints |
|---|---|
| Autenticación | 3 |
| Usuarios | 7 |
| Roles | 5 |
| Datos Paciente | 7 |
| Datos Maternos | 5 |
| Historia Familiar | 5 |
| Enfermedades | 5 |
| Nacimiento/Desarrollo | 5 |
| Info Vacuna | 5 |
| Datos Vacuna | 5 |
| Examen Físico | 5 |
| Tipo Cita | 5 |
| Consultorio | 5 |
| Citas | 8 |
| Control de Vistas | 6 |
| Reportes | 4 |
| Backups | 2 |
| Seed | 2 |
| **Total** | **84** |

*Documento generado para el proyecto Control Pacientes Pediátrico.*
