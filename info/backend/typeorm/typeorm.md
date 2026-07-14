# TypeORM — Mapeo Objeto-Relacional

## 1. ¿Qué es TypeORM?

TypeORM es un ORM (Object-Relational Mapper) para TypeScript/JavaScript que permite interactuar con la base de datos usando objetos y decoradores en lugar de SQL raw. En este proyecto se usa con PostgreSQL.

---

## 2. Stack

| Librería | Versión | Propósito |
|---|---|---|
| `@nestjs/typeorm` | ^1.0.0 | Módulo NestJS para integrar TypeORM |
| `typeorm` | ^0.3.x | ORM principal |
| `pg` | ^8.x | Driver nativo de PostgreSQL |
| `class-validator` | — | Validación de DTOs (complementario) |
| `uuid` | — | Generación de UUIDs para `id_num_historia` |

---

## 3. Configuración

**Archivo:** `app.module.ts`

```typescript
TypeOrmModule.forRootAsync({
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    type: 'postgres',
    host: config.get<string>('DB_HOST', 'localhost'),
    port: config.get<number>('DB_PORT', 5432),
    username: config.get<string>('DB_USERNAME', 'postgres'),
    password: config.get<string>('DB_PASSWORD'),
    database: config.get<string>('DB_NAME'),
    entities: [__dirname + '/**/*.entity{.ts,.js}'],
    synchronize: config.get<string>('NODE_ENV') !== 'production',
  }),
}),
```

| Propiedad | Valor | Descripción |
|---|---|---|
| `type` | `postgres` | Motor de base de datos |
| `host` | `DB_HOST` (default: `localhost`) | Host del servidor |
| `port` | `DB_PORT` (default: `5432`) | Puerto de conexión |
| `username` | `DB_USERNAME` (default: `postgres`) | Usuario |
| `password` | `DB_PASSWORD` | Contraseña |
| `database` | `DB_NAME` | Nombre de la base de datos |
| `entities` | `__dirname + '/**/*.entity{.ts,.js}'` | Patrón de búsqueda de entidades |
| `synchronize` | `true` en desarrollo / `false` en producción | Sincronización automática de esquema |

### `synchronize: true` — ¿Qué implica?

En `NODE_ENV=development`, TypeORM crea/actualiza automáticamente las tablas según las entidades definidas. No es necesario ejecutar migraciones.

**No usar en producción** — puede causar pérdida de datos. En producción, el valor por defecto es `false` (ya que `NODE_ENV` no será `development`).

---

## 4. Patrón de PK: Surrogate + Business Key (Option C)

Este proyecto usa una estrategia mixta para `datos_paciente`:

```typescript
export class DatosPaciente {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;                    // ← Surrogate PK (auto-increment)

  @Column({ type: 'uuid', unique: true })
  id_num_historia!: string;       // ← Business Key (UUID visible para doctores)
  // ...
}
```

### ¿Por qué este enfoque?

| Aspecto | `id` (int) | `id_num_historia` (uuid) |
|---|---|---|
| Propósito | FK en tablas hijas | Identificador visible para el usuario |
| Generación | Automática (SERIAL) | Manual con `uuid.v4()` |
| Tipo | `int` (4 bytes) | `uuid` (16 bytes) |
| Índice | Clustered PK | Unique index |
| Uso en FK | Tablas hijas referencian `datos_paciente.id` | Búsquedas por número de historia |

### Tablas hijas y sus FKs

| Tabla | FK en tabla hija | FK column name | Type |
|---|---|---|---|
| `historia_familiar` | `paciente` → `datos_paciente.id` | `id_num_historia` | `@ManyToOne` |
| `enfermedades` | `paciente` → `datos_paciente.id` | `id_num_historia` | `@ManyToOne` |
| `nacimiento_desarrollo` | `paciente` → `datos_paciente.id` | `num_historia` | `@ManyToOne` |
| `datos_vacuna` | `paciente` → `datos_paciente.id` | `id_num_historia` | `@ManyToOne` |
| `examen_fisico` | `paciente` → `datos_paciente.id` | `id_num_historia` | `@ManyToOne` |
| `citas` | `paciente` → `datos_paciente.id` | `paciente_id` | `@ManyToOne` (nullable) |

> **Importante:** Aunque las columnas FK se llaman `id_num_historia` o `num_historia`, **referencian `datos_paciente.id`** (int), no `id_num_historia` (uuid). Esto es un naming confuso pero deliberado. Ver sección 6.

---

## 5. Las 14 entidades

### 5.1 `Rol` — Tabla: `roles`

```typescript
@PrimaryGeneratedColumn({ name: 'id_rol' })  id_rol!: number;
@Column({ length: 100, unique: true })       rol_user!: string;
```

### 5.2 `Usuario` — Tabla: `usuarios`

```typescript
@PrimaryGeneratedColumn('uuid', { name: 'id' })  id!: string;
@Column({ length: 40 })                          nombre!: string;
@Column({ length: 40 })                          apellido!: string;
@Column({ length: 255, unique: true })           email!: string;
@Column({ length: 255 })                         password!: string;
@Column({ length: 50, unique: true })            username!: string;
@ManyToOne(() => Rol, { nullable: true, eager: true })
@JoinColumn({ name: 'id_rol' })                  rol!: Rol;
@Column({ length: 20, nullable: true, name: 'phone_number' })
phone_number!: string;
@Column({ type: 'boolean', default: true, name: 'is_active' })
is_active!: boolean;
@Column({ type: 'boolean', default: false, name: 'is_verified' })
is_verified!: boolean;
@CreateDateColumn({ name: 'created_at' })         created_at!: Date;
@UpdateDateColumn({ name: 'updated_at' })         updated_at!: Date;
@Column({ type: 'timestamp', nullable: true, name: 'last_login' })
last_login!: Date;
@Column({ type: 'int', default: 0 })              intentos!: number;
@Column({ type: 'int', default: 3, name: 'maximo_intentos' })
maximo_intentos!: number;
@Column({ type: 'uuid', nullable: true, unique: true, name: 'reset_token' })
reset_token!: string;
@Column({ type: 'timestamp', nullable: true, name: 'reset_token_expires' })
reset_token_expires!: Date;
```

### 5.3 `DatosPaciente` — Tabla: `datos_paciente`

```typescript
@PrimaryGeneratedColumn({ type: 'int' })   id!: number;
@Column({ type: 'uuid', unique: true })    id_num_historia!: string;
@Column({ length: 30 })                    nombres!: string;
@Column({ length: 30 })                    apellidos!: string;
@Column({ length: 12 })                    fecha_nacimiento!: string;
@Column({ type: 'text' })                  lugar_nacimiento!: string;
@Column({ length: 20, nullable: true, default: '' }) obstetra!: string;
@Column({ length: 12 })                    cedula_representante!: string;
@Column({ length: 12 })                    cedula_madre!: string;
@CreateDateColumn({ name: 'created_at' })  created_at!: Date;
@UpdateDateColumn({ name: 'updated_at' })  updated_at!: Date;
```

### 5.4 `DatosMaterno` — Tabla: `datos_maternos`

```typescript
@PrimaryColumn({ length: 12 })             cedula!: string;    // ← PK natural
@Column({ length: 30 })                    nombres!: string;
@Column({ length: 30 })                    apellidos!: string;
@Column('int', { default: 0 })             gesta!: number;
@Column('int', { default: 0 })             para!: number;
@Column('int', { default: 0 })             cesaria!: number;
@Column('int', { default: 0 })             abortos!: number;
@Column('int', { default: 0 })             obitos!: number;
@Column('int', { default: 0 })             hijos!: number;
```

### 5.5 `HistoriaFamiliar` — Tabla: `historia_familiar`

```typescript
@PrimaryGeneratedColumn({ type: 'int' })         id!: number;
@Column({ type: 'text' })                        nom_ape!: string;
@Column({ length: 30 })                          parentesco!: string;
@Column({ type: 'text' })                        enfermedad!: string;
@ManyToOne(() => DatosPaciente, { nullable: false })
@JoinColumn({ name: 'id_num_historia' })         paciente!: DatosPaciente;
```

### 5.6 `Enfermedad` — Tabla: `enfermedades`

```typescript
@PrimaryGeneratedColumn({ type: 'int' })         id!: number;
@Column({ type: 'text' })                        enfermedad!: string;
@Column({ type: 'text', nullable: true })        tratamiento!: string;
@Column({ type: 'text', nullable: true })        medicamento!: string;
@Column({ type: 'text', nullable: true })        observacion!: string;
@ManyToOne(() => DatosPaciente, { nullable: false })
@JoinColumn({ name: 'id_num_historia' })         paciente!: DatosPaciente;
```

### 5.7 `NacimientoDesarrollo` — Tabla: `nacimiento_desarrollo`

```typescript
@PrimaryGeneratedColumn({ type: 'int' })         id!: number;
// 20 campos clínicos (text, nullable): termino, condicion_nacimiento,
// condicion_primera_semana, cianosis, convulciones, ictericia, apgar_2,
// parto, peso_nacer, alimentacion, seseto, camino, primer_diente,
// control_vesical, grupo_rh, talla_nacer, separo, primera_palabras,
// frases_cortas, control_intestinos
@ManyToOne(() => DatosPaciente, { nullable: false })
@JoinColumn({ name: 'num_historia' })           paciente!: DatosPaciente;
```

### 5.8 `InfoVacuna` — Tabla: `info_vacuna` (lookup table)

```typescript
@PrimaryGeneratedColumn({ type: 'int' })          id!: number;
@Column({ length: 30, unique: true })             vacuna!: string;
@Column({ length: 100, nullable: true })          descripcion?: string;
@Column({ length: 50, nullable: true })           edad_recomendada?: string;
```

### 5.9 `DatosVacuna` — Tabla: `datos_vacuna`

```typescript
@PrimaryGeneratedColumn({ type: 'int' })         id!: number;
@Column({ length: 20, nullable: true })          dosis1!: string;
@Column({ length: 20, nullable: true })          dosis2!: string;
@Column({ length: 20, nullable: true })          dosis3!: string;
@Column({ length: 20, nullable: true })          refuerzo!: string;
@Column({ length: 20, nullable: true })          observacion!: string;
@ManyToOne(() => DatosPaciente, { nullable: false })
@JoinColumn({ name: 'id_num_historia' })         paciente!: DatosPaciente;
@ManyToOne(() => InfoVacuna, { nullable: false })
@JoinColumn({ name: 'id_vacuna' })               vacuna!: InfoVacuna;
```

### 5.10 `ExamenFisico` — Tabla: `examen_fisico`

```typescript
@PrimaryGeneratedColumn({ type: 'int' })         id!: number;
// 26 campos clínicos: peso, talla, cirf_cef, temperatura, pulso_ppm,
// frecuencia_respiratoria (6 required) + cabeza, ojos, oidos, naris, boca,
// dientes, garganta, cuello, torax, corazon, pulmones, abdomen, genitales,
// extremidades, piel, adenopatia, reflejos, desarrollo, nutricion,
// analisis_laboratorio (20 optional)
@ManyToOne(() => DatosPaciente, { nullable: false })
@JoinColumn({ name: 'id_num_historia' })         paciente!: DatosPaciente;
```

### 5.11 `TipoCita` — Tabla: `tipo_cita`

```typescript
@PrimaryGeneratedColumn({ type: 'int' })     id!: number;
@Column({ length: 30, unique: true })        nombre!: string;
@Column({ length: 100, nullable: true })     descripcion?: string;
@Column({ type: 'int', default: 30 })        duracion_minutos!: number;
```

### 5.12 `Consultorio` — Tabla: `consultorio`

```typescript
@PrimaryGeneratedColumn({ type: 'int' })     id!: number;
@Column({ length: 50, unique: true })        nombre!: string;
@Column({ length: 100, nullable: true })     descripcion?: string;
@Column({ type: 'boolean', default: true })  activo!: boolean;
```

### 5.13 `Cita` — Tabla: `citas`

```typescript
@PrimaryGeneratedColumn({ type: 'int' })         id!: number;
@ManyToOne(() => DatosPaciente, { nullable: true })
@JoinColumn({ name: 'paciente_id' })             paciente?: DatosPaciente;
@Column({ type: 'int', nullable: true })         paciente_id!: number | null;
@Column({ type: 'varchar', length: 12, nullable: true })
cedula_representante!: string | null;
// ... (campos de paciente nuevo: cedula_madre, nombres, apellidos,
//      fecha_nacimiento, lugar_nacimiento)
@ManyToOne(() => TipoCita)
@JoinColumn({ name: 'tipo_cita_id' })            tipoCita!: TipoCita;
@Column({ type: 'int' })                         tipo_cita_id!: number;
@ManyToOne(() => Consultorio)
@JoinColumn({ name: 'consultorio_id' })          consultorio!: Consultorio;
@Column({ type: 'int' })                         consultorio_id!: number;
@Column({ type: 'date' })                        fecha!: string;
@Column({ type: 'time' })                        hora_inicio!: string;
@Column({ type: 'int', default: 30 })            duracion!: number;
@Column({ type: 'time' })                        hora_fin!: string;
@Column({ type: 'varchar', length: 20, default: 'confirmada' })
estado!: string;
@Column({ type: 'text', nullable: true })        motivo!: string | null;
@Column({ type: 'text', nullable: true })        observaciones!: string | null;
@CreateDateColumn({ name: 'created_at' })        created_at!: Date;
@UpdateDateColumn({ name: 'updated_at' })        updated_at!: Date;
```

### 5.14 `ControlVista` — Tabla: `control_vista`

```typescript
@PrimaryGeneratedColumn({ type: 'int' })         id!: number;
@ManyToOne(() => Rol)
@JoinColumn({ name: 'rol_id' })                  rol!: Rol;
@Column({ type: 'int' })                         rol_id!: number;
@Column({ length: 100 })                         pagina!: string;
@Column({ type: 'boolean', default: true })      visible!: boolean;
```

---

## 6. Patrón de creación de FKs con `as any`

En los seed data y servicios, las relaciones FK se establecen mediante un cast `as any` de TypeORM:

```typescript
// Crear relación FK usando el ID de la entidad relacionada
{ paciente: { id: id_num_historia } as any }
{ vacuna: { id: id_vacuna } as any }
{ tipoCita: { id: tipo_cita_id } as any }
```

Esto funciona porque TypeORM acepta objetos parciales para establecer relaciones. El `as any` evita errores de tipo de TypeScript.

### Diferencia entre FK column name y entity field

| Tabla hija | Entity field | FK column name (DB) | Referencia a |
|---|---|---|---|
| `historia_familiar` | `paciente` | `id_num_historia` | `datos_paciente.id` |
| `enfermedades` | `paciente` | `id_num_historia` | `datos_paciente.id` |
| `nacimiento_desarrollo` | `paciente` | `num_historia` | `datos_paciente.id` |
| `datos_vacuna` | `paciente` | `id_num_historia` | `datos_paciente.id` |
| `examen_fisico` | `paciente` | `id_num_historia` | `datos_paciente.id` |
| `citas` | `paciente` | `paciente_id` | `datos_paciente.id` |

Aunque las columnas se llaman `id_num_historia` y `num_historia`, **siempre referencian `datos_paciente.id`** (int auto-increment), no `datos_paciente.id_num_historia` (uuid).

---

## 7. TypeORM v1 — Sintaxis de relaciones

La versión 1 de `@nestjs/typeorm` requiere sintaxis de objeto para `relations` y `select`:

### ✅ Correcto (object syntax)

```typescript
find({
  relations: { rol: true },
  select: { id: true, nombre: true, rol: { id_rol: true, rol_user: true } },
});
```

### ❌ Incorrecto (array syntax — falla en compilación)

```typescript
find({ relations: ['rol'], select: ['id', 'nombre'] });
```

### ⚠️ Ojo con `@Column('int', { ... })`

TypeORM v1 no soporta `@Column({ type: 'int', width: 2 })`. Usar:

```typescript
@Column('int', { default: 0 })
gesta!: number;
```

---

## 8. Diagrama de relaciones

```
roles ──► usuarios
            │
            ▼
    ┌─── datos_paciente ◄── historia_familiar
    │        │           ◄── enfermedades
    │        │           ◄── nacimiento_desarrollo
    │        │           ◄── examen_fisico
    │        │           ◄── datos_vacuna ◄── info_vacuna
    │        │           ◄── citas        ◄── tipo_cita
    │        │                            ◄── consultorio
    │        ▼
    │   datos_maternos (PK natural: cedula, sin FK)
    │
    └─── control_vista ◄── roles
```

---

## 9. Columnas de auditoría

Varias entidades incluyen timestamps automáticos:

| Decorador | Columna | Propósito |
|---|---|---|
| `@CreateDateColumn` | `created_at` | Fecha de creación (automático) |
| `@UpdateDateColumn` | `updated_at` | Fecha de última modificación (automático) |
| `@Column` + `default` | `last_login` | Último inicio de sesión (manual) |

---

## 10. Convenciones

| Aspecto | Convención |
|---|---|
| Nombres de tablas | `snake_case` (plural) |
| Nombres de columnas | `snake_case` |
| Nombres de entidades | `PascalCase` (singular) |
| PK auto-increment | `@PrimaryGeneratedColumn({ type: 'int' })` |
| PK UUID | `@PrimaryGeneratedColumn('uuid')` |
| PK natural | `@PrimaryColumn({ length: ... })` |
| FK | `@ManyToOne` + `@JoinColumn` |
| Relaciones eager | `{ eager: true }` solo en `Rol` dentro de `Usuario` |
| Default nullable | `{ nullable: true }` en campos opcionales |

*Documento generado para el proyecto Control Pacientes Pediátrico.*
