# Validación — DTOs y ValidationPipe

## 1. ¿Cómo funciona la validación?

NestJS usa `class-validator` + `class-transformer` para validar los datos de entrada. El flujo es:

```
Petición HTTP → Body JSON
       │
       ▼
class-transformer convierte JSON a instancia del DTO
       │
       ▼
class-validator evalúa los decoradores (@IsNotEmpty, @IsString, etc.)
       │
       ▼
ValidationPipe con whitelist: true + forbidNonWhitelisted: true
       ├── ¿Propiedad sin decorador? → Eliminada (whitelist)
       ├── ¿Propiedad extra? → Error 400 (forbidNonWhitelisted)
       └── ¿Todo ok? → DTO validado al controlador
```

---

## 2. Configuración del ValidationPipe

**Archivo:** `main.ts`

```typescript
app.useGlobalPipes(
  new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
);
```

### Opciones

| Opción | Valor | Comportamiento |
|---|---|---|
| `whitelist` | `true` | Elimina propiedades del body que **no tienen decorador** en el DTO |
| `forbidNonWhitelisted` | `true` | Lanza `BadRequestException` si hay propiedades extra (en lugar de solo eliminarlas) |

### Ejemplo

```typescript
// DTO
export class CreateRolDto {
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  rol_user!: string;
}

// Request body enviado:
{ "rol_user": "Administrador", "malicious_field": "hack" }

// Con whitelist=true + forbidNonWhitelisted=true:
// → Error 400: "property malicious_field should not exist"

// Con whitelist=true + forbidNonWhitelisted=false:
// → OK, pero malicious_field es eliminada silenciosamente
```

---

## 3. Decoradores `class-validator` usados en el proyecto

| Decorador | # usos | Dónde se usa |
|---|---|---|
| `@IsString()` | ~55 | Todos los campos de texto |
| `@IsNotEmpty()` | ~35 | Campos obligatorios (username, password, nombre, email, etc.) |
| `@IsOptional()` | ~35 | Campos opcionales (obstetra, dosis1, descripcion, etc.) |
| `@MaxLength(n)` | ~20 | `nombres(30)`, `apellidos(30)`, `cedula(12)`, `email(255)`, etc. |
| `@IsInt()` | ~15 | `id_num_historia`, `id_vacuna`, `gesta`, `para`, `rol_id`, etc. |
| `@Min(n)` | ~6 | `gesta(0)`, `para(0)`, `duracion_minutos(1)`, `horas_expiracion(1)` |
| `@Max(n)` | ~5 | Campos maternos: `gesta(99)`, `para(99)`, `cesaria(99)`, etc. |
| `@IsBoolean()` | ~5 | `is_active`, `is_verified`, `activo`, `visible` |
| `@IsEmail()` | 1 | `email` en `CreateUsuarioDto` |
| `@Length(1, 100)` | 1 | `rol_user` en `CreateRolDto` |
| `@IsUUID()` | 1 | `reset_token` en `ResetPasswordDto` |
| `@IsNumber()` | 1 | `horas_expiracion` en `ResetTokenDto` |
| `@IsDateString()` | 1 | `fecha` en `CreateCitaDto` |
| `@Matches(regex)` | 1 | `hora_inicio` en `CreateCitaDto` (valida formato HH:MM) |
| `@ValidateIf(fn)` | 5 | Campos condicionales en `CreateCitaDto` |

---

## 4. DTOs del proyecto (33 archivos)

### 4.1 `auth/dto/`

**`login.dto.ts`**
```typescript
export class LoginDto {
  @IsNotEmpty() @IsString() username!: string;
  @IsNotEmpty() @IsString() password!: string;
}
```

### 4.2 `rol/dto/`

**`create-rol.dto.ts`**
```typescript
export class CreateRolDto {
  @IsString() @IsNotEmpty() @Length(1, 100) rol_user!: string;
}
```

**`update-rol.dto.ts`** → `extends PartialType(CreateRolDto)` (de `@nestjs/mapped-types`)

### 4.3 `usuarios/dto/`

**`create-usuario.dto.ts`** — Campos: `nombre(40)`, `apellido(40)`, `email`, `password(255)`, `username(50)` (required); `id_rol`, `phone_number(20)`, `is_active`, `is_verified` (optional)

**`update-usuario.dto.ts`** → `extends PartialType(CreateUsuarioDto)` (de `@nestjs/swagger`)

**`reset-token.dto.ts`** — `horas_expiracion: @IsNotEmpty() @IsNumber() @Min(1)`

**`reset-password.dto.ts`** — `reset_token: @IsNotEmpty() @IsUUID()`, `new_password: @IsNotEmpty() @IsString()`

### 4.4 `datos_paciente/dto/`

**`create-datos_paciente.dto.ts`** — `nombres(30)`, `apellidos(30)`, `fecha_nacimiento(12)`, `lugar_nacimiento`, `cedula_representante(12)`, `cedula_madre(12)` (required); `obstetra(20)` (optional)

### 4.5 `datos_maternos/dto/`

**`create-datos_materno.dto.ts`** — `cedula(12)`, `nombres(30)`, `apellidos(30)` (required); `gesta`, `para`, `cesaria`, `abortos`, `obitos`, `hijos` (optional, `@IsInt() @Min(0) @Max(99)`)

### 4.6 `historia_familiar/dto/`

**`create-historia_familiar.dto.ts`** — `nom_ape`, `parentesco(30)`, `enfermedad` (required); `id_num_historia` (`@IsInt()` required)

### 4.7 `enfermedades/dto/`

**`create-enfermedad.dto.ts`** — `enfermedad` (required); `tratamiento`, `medicamento`, `observacion` (optional); `id_num_historia` (`@IsInt()` required)

### 4.8 `nacimiento_desarrollo/dto/`

**`create-nacimiento_desarrollo.dto.ts`** — 20 campos opcionales (`termino`, `condicion_nacimiento`, `cianosis`, `apgar_2`, `parto`, `peso_nacer(10)`, `alimentacion`, `camino`, `grupo_rh(6)`, `talla_nacer(4)`, etc.) + `num_historia` (`@IsInt()` required)

### 4.9 `info_vacuna/dto/`

**`create-info_vacuna.dto.ts`** — `vacuna(30)` (required); `descripcion(100)`, `edad_recomendada(50)` (optional)

### 4.10 `datos_vacuna/dto/`

**`create-datos_vacuna.dto.ts`** — `dosis1(20)`, `dosis2(20)`, `dosis3(20)`, `refuerzo(20)`, `observacion(20)` (optional); `id_num_historia`, `id_vacuna` (`@IsInt()` required)

### 4.11 `examen_fisico/dto/`

**`create-examen_fisico.dto.ts`** — `peso`, `talla`, `cirf_cef`, `temperatura`, `pulso_ppm`, `frecuencia_respiratoria` (6 required) + `cabeza`, `ojos`, `oidos`, `naris`, `boca`, `dientes`, `garganta`, `cuello`, `torax`, `corazon`, `pulmones`, `abdomen`, `genitales`, `extremidades`, `piel`, `adenopatia`, `reflejos`, `desarrollo`, `nutricion`, `analisis_laboratorio` (20 optional) + `id_num_historia` (`@IsInt()` required)

### 4.12 `tipo_cita/dto/`

**`create-tipo_cita.dto.ts`** — `nombre(30)` (required); `descripcion(100)`, `duracion_minutos` (`@IsInt() @Min(1)`, optional)

### 4.13 `consultorio/dto/`

**`create-consultorio.dto.ts`** — `nombre(50)` (required, con `@ApiProperty`); `descripcion(100)`, `activo` (optional, con `@ApiPropertyOptional`)

### 4.14 `citas/dto/` — El más complejo

**`create-cita.dto.ts`** — Soporta dos casos:

**Caso 1: Paciente existente** (`paciente_id` presente)
```typescript
{ paciente_id: 1, tipo_cita_id: 1, consultorio_id: 1,
  fecha: "2026-07-02", hora_inicio: "08:00" }
```

**Caso 2: Paciente nuevo** (`paciente_id` ausente, campos del representante requeridos)
```typescript
{ tipo_cita_id: 1, consultorio_id: 1, fecha: "2026-07-02",
  hora_inicio: "08:00", cedula_representante: "V-12345678",
  cedula_madre: "V-87654321", nombres: "Carlos", apellidos: "López" }
```

Usa `@ValidateIf((o) => !o.paciente_id)` para hacer obligatorios los campos de paciente nuevo solo cuando no hay `paciente_id`.

Validaciones adicionales:
- `fecha` → `@IsDateString()` (formato ISO: YYYY-MM-DD)
- `hora_inicio` → `@Matches(/^([01]\d|2[0-3]):[0-5]\d$/)` (HH:MM)
- `duracion` → `@IsInt() @Min(15)` (mínimo 15 minutos)

### 4.15 `control_vista/dto/`

**`create-control_vista.dto.ts`** — `rol_id` (`@IsInt()`), `pagina(100)`, `visible` (optional boolean)

**`update-control_vista.dto.ts`** — (NO usa PartialType) Solo `visible` (optional boolean)

---

## 5. `PartialType` — DTOs de actualización

Casi todos los DTOs de actualización usan `PartialType`:

```typescript
import { PartialType } from '@nestjs/swagger';
import { CreateXDto } from './create-x.dto';
export class UpdateXDto extends PartialType(CreateXDto) {}
```

Esto hace que **todos los campos del Create sean opcionales** en el Update.

Hay dos variantes de `PartialType` usadas:

| Origen | Paquete | Módulo |
|---|---|---|
| `@nestjs/swagger` | `@nestjs/swagger` | Todos excepto rol |
| `@nestjs/mapped-types` | `@nestjs/mapped-types` | `rol/dto/` |

> `@nestjs/swagger` genera documentación OpenAPI para los campos; `@nestjs/mapped-types` no. Se usa `mapped-types` en `rol` porque no necesita documentación Swagger específica.

**Excepción:** `UpdateControlVistaDto` no usa `PartialType` porque solo permite actualizar `visible`.

---

## 6. Decoradores `@ApiProperty` en DTOs

Algunos DTOs incluyen `@ApiProperty` y `@ApiPropertyOptional` para mejorar la documentación Swagger:

```typescript
export class CreateConsultorioDto {
  @ApiProperty({ example: 'Consultorio 1' })
  @IsNotEmpty() @IsString() @MaxLength(50)
  nombre!: string;

  @ApiPropertyOptional({ example: 'Consultorio principal' })
  @IsOptional() @IsString() @MaxLength(100)
  descripcion?: string;
}
```

**DTOs que usan `@ApiProperty`:**
- `create-consultorio.dto.ts` — nombre, descripcion, activo
- `create-cita.dto.ts` — todos los campos (con ejemplos y descripciones)

---

## 7. Errores de validación

Cuando el `ValidationPipe` rechaza una petición, la respuesta es:

```json
{
  "message": [
    "username must be a string",
    "password should not be empty"
  ],
  "error": "Bad Request",
  "statusCode": 400
}
```

Con `forbidNonWhitelisted: true`, propiedades extra generan:

```json
{
  "message": [
    "property malicious_field should not exist"
  ],
  "error": "Bad Request",
  "statusCode": 400
}
```

---

## 8. Buenas prácticas en el proyecto

| Práctica | Aplicación |
|---|---|
| Validar tipos | `@IsString()`, `@IsInt()`, `@IsBoolean()` en todos los campos |
| Validar longitudes | `@MaxLength()` en campos de texto acotados |
| Validar rangos | `@Min()`, `@Max()` en campos numéricos |
| Validar formato | `@IsEmail()`, `@IsUUID()`, `@Matches()`, `@IsDateString()` |
| Campos condicionales | `@ValidateIf()` en DTOs con lógica condicional |
| Reutilización | `PartialType` para DTOs de actualización |
| Documentación | `@ApiProperty()` en DTOs expuestos en Swagger |
| No confiar en el cliente | `whitelist` + `forbidNonWhitelisted` global |
| Transformación segura | `@Type(() => Number)` en campos que llegan como string |

---

## 9. DTOs obsoletos / no usados

Dentro de `enfermedades/dto/` existen dos archivos que **no se usan**:

- `create-enfermedade.dto.ts` — clase vacía (`export class CreateEnfermedadeDto {}`)
- `update-enfermedade.dto.ts` — `extends PartialType(CreateEnfermedadeDto)`

Son restos de una entidad `Enfermedade` que nunca se implementó. La entidad real es `Enfermedad` (sin la 'e' extra) y sus DTOs reales son `create-enfermedad.dto.ts` y `update-enfermedad.dto.ts`.

*Documento generado para el proyecto Control Pacientes Pediátrico.*
