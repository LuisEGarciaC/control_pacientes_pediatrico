# Swagger — Documentación de la API

## 1. ¿Qué es Swagger?

Swagger (OpenAPI) es un estándar para documentar APIs REST. NestJS lo integra mediante `@nestjs/swagger`, que genera automáticamente una interfaz web interactiva donde se pueden ver y probar todos los endpoints.

En este proyecto está disponible en: **`http://localhost:3000/api/docs`**

---

## 2. Stack

| Librería | Propósito |
|---|---|
| `@nestjs/swagger` | Módulo NestJS para integrar OpenAPI |
| `swagger-ui-express` | Interfaz web interactiva (incluido en `@nestjs/swagger`) |

---

## 3. Configuración en `main.ts`

**Archivo:** `backend/src/main.ts` (líneas 19-26)

```typescript
const config = new DocumentBuilder()
  .setTitle(process.env.SET_TITLE || 'API DOCUMENTATION')
  .setDescription(process.env.SET_DESCRIPTION || 'API REST del sistema')
  .setVersion(process.env.SET_VERSION || '1.0.0')
  .addBearerAuth()
  .build();
const document = SwaggerModule.createDocument(app, config);
SwaggerModule.setup('api/docs', app, document);
```

### Propiedades del documento

| Método | Descripción | Origen |
|---|---|---|
| `.setTitle()` | Título mostrado en la interfaz | `.env` → `SET_TITLE` |
| `.setDescription()` | Descripción de la API | `.env` → `SET_DESCRIPTION` |
| `.setVersion()` | Versión de la API | `.env` → `SET_VERSION` |
| `.addBearerAuth()` | Añade botón "Authorize" para JWT | — |

### Variables de entorno (`.env`)

```env
SET_TITLE=Control Pacientes Pediátrico API
SET_DESCRIPTION=API REST para el control de pacientes pediátricos
SET_VERSION=1.0.0
```

---

## 4. Endpoint de Swagger

```
http://localhost:3000/api/docs
```

- Sirve la interfaz UI de Swagger (swagger-ui-express)
- También expone el documento OpenAPI raw en: `http://localhost:3000/api/docs-json`

---

## 5. Decoradores Swagger por controlador

Cada controlador del proyecto usa decoradores para documentar sus endpoints.

### 5.1 `@ApiTags()` — Agrupar endpoints

Se usa a nivel de clase para agrupar endpoints relacionados:

```typescript
@ApiTags('Autenticación')
@Controller('auth')
export class AuthController { ... }
```

Grupos existentes en el proyecto:

| Tag | Controlador |
|---|---|
| `Autenticación` | `auth.controller.ts` |
| `Usuarios` | `usuarios.controller.ts` |
| `Datos Paciente` | `datos_paciente.controller.ts` |
| `Historia Familiar` | `historia_familiar.controller.ts` |
| `Enfermedades` | `enfermedades.controller.ts` |
| `Nacimiento/Desarrollo` | `nacimiento_desarrollo.controller.ts` |
| `Vacunas` | `info_vacuna.controller.ts` |
| `Vacunas Paciente` | `datos_vacuna.controller.ts` |
| `Examen Físico` | `examen_fisico.controller.ts` |
| `Citas` | `citas.controller.ts` |
| `Tipo Cita` | `tipo_cita.controller.ts` |
| `Consultorio` | `consultorio.controller.ts` |
| `Roles` | `rol.controller.ts` |
| `Datos Maternos` | `datos_maternos.controller.ts` |
| `Reportes` | `reportes.controller.ts` |
| `Backups` | `backups.controller.ts` |
| `Control de Vistas` | `control_vista.controller.ts` |
| `Seed` | `seed.controller.ts` |

### 5.2 `@ApiOperation()` — Describir endpoint

```typescript
@Post('login')
@ApiOperation({ summary: 'Iniciar sesión' })
async login(@Request() req: any) { ... }
```

### 5.3 `@ApiResponse()` — Documentar respuestas

```typescript
@ApiResponse({ status: 200, description: 'Token JWT retornado' })
@ApiResponse({ status: 401, description: 'Credenciales inválidas' })
```

### 5.4 `@ApiBody()` — Documentar body (cuando no hay DTO)

```typescript
@Post('export')
@ApiBody({
  schema: {
    properties: {
      tables: { type: 'array', items: { type: 'string' } }
    }
  }
})
async exportTables(@Body('tables') tables: string[]) { ... }
```

### 5.5 `@ApiBearerAuth()` — Indicar que requiere JWT

Se añade globalmente en `main.ts` con `.addBearerAuth()`. A nivel de controlador se puede usar `@ApiBearerAuth()` si se quiere documentar específicamente.

---

## 6. Botón "Authorize" (JWT)

Swagger incluye un botón **Authorize** (candado) gracias a `.addBearerAuth()`. Para probar endpoints protegidos:

1. Ir a `http://localhost:3000/api/docs`
2. Hacer clic en **Authorize** (arriba a la derecha)
3. Ingresar: `Bearer <token>` (obtenido de `POST /api/auth/login`)
4. Todas las peticiones subsecuentes incluirán el header `Authorization: Bearer <token>`

---

## 7. Ejemplo de vista Swagger

Al abrir `http://localhost:3000/api/docs` se muestra:

```
┌─────────────────────────────────────────────────────────┐
│  Swagger UI                                              │
│  ┌─────────────────────────────────────────────────────┐ │
│  │ Authorize                                           │ │
│  └─────────────────────────────────────────────────────┘ │
│                                                          │
│  ┌─ Autenticación ─────────────────────────────────────┐ │
│  │  POST /auth/login        [▶]                        │ │
│  │  POST /auth/register     [▶]                        │ │
│  │  GET  /auth/profile      [▶]  🔒                    │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
│  ┌─ Usuarios ──────────────────────────────────────────┐ │
│  │  POST   /usuarios         [▶]  🔒                    │ │
│  │  GET    /usuarios         [▶]  🔒                    │ │
│  │  GET    /usuarios/:id     [▶]  🔒                    │ │
│  │  PATCH  /usuarios/:id     [▶]  🔒                    │ │
│  │  DELETE /usuarios/:id     [▶]  🔒                    │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
│  ┌─ Citas ─────────────────────────────────────────────┐ │
│  │  POST   /citas              [▶]  🔒                  │ │
│  │  GET    /citas              [▶]  🔒                  │ │
│  │  GET    /citas/ocupados     [▶]  🔒                  │ │
│  │  GET    /citas/fecha/:fecha [▶]  🔒                  │ │
│  │  GET    /citas/paciente/:id [▶]  🔒                  │ │
│  │  GET    /citas/:id          [▶]  🔒                  │ │
│  │  PATCH  /citas/:id          [▶]  🔒                  │ │
│  │  DELETE /citas/:id          [▶]  🔒                  │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
│  (17 grupos en total)                                    │
└─────────────────────────────────────────────────────────┘
```

El icono 🔒 indica que el endpoint requiere autenticación JWT.

---

## 8. Probar endpoints desde Swagger

Cada endpoint expandible muestra:

1. **Parameters** — Query params, path params, headers
2. **Request body** — Esquema JSON (si aplica)
3. **Responses** — Códigos de estado y modelos de respuesta
4. Botón **"Try it out"** → permite ejecutar la petición real contra la API

---

## 9. Esquemas generados automáticamente

Swagger genera esquemas a partir de los **DTOs** con decoradores `class-validator`:

```typescript
// Ejemplo: CreateCitaDto
{
  "paciente_id": 1,
  "tipo_cita_id": 1,
  "consultorio_id": 1,
  "fecha": "2026-07-15",
  "hora_inicio": "08:00",
  "motivo": "Consulta de rutina",
  "observaciones": "Traer exámenes"
}
```

También documenta las **entidades** si se decoran con `@ApiProperty()`.

---

## 10. Documentación raw (JSON)

El documento OpenAPI completo está disponible en formato JSON:

```
GET http://localhost:3000/api/docs-json
```

Esto permite importar la API en herramientas como Postman, Insomnia, o generadores de clientes.

---

## 11. Comandos útiles

```bash
# Abrir Swagger en el navegador
start http://localhost:3000/api/docs

# Obtener el documento OpenAPI raw
curl http://localhost:3000/api/docs-json | jq .
```

*Documento generado para el proyecto Control Pacientes Pediátrico.*
