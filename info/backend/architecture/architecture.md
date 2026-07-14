# Arquitectura del Backend

## 1. Estructura de directorios

```
backend/
├── docker-compose.yml          # PostgreSQL en contenedor
├── .env                        # Variables de entorno
├── package.json                # Dependencias y scripts
├── nest-cli.json               # Configuración de NestJS CLI
├── tsconfig.json               # Configuración de TypeScript
├── tsconfig.build.json         # Configuración de build
├── postgres/                   # Volumen persistente de datos (creado por Docker)
│
└── src/
    ├── main.ts                 # Punto de entrada: bootstrap()
    ├── app.module.ts           # Módulo raíz: importa todos los módulos
    ├── app.controller.ts       # Controlador raíz (GET /)
    ├── app.service.ts          # Servicio raíz
    │
    ├── common/                 # Código compartido
    │   └── pagination/
    │       ├── pagination.helper.ts      # Helper para paginación
    │       └── pagination.interface.ts   # Interfaces PaginationQuery, PaginatedResult
    │
    ├── auth/                   # Autenticación
    │   ├── auth.module.ts
    │   ├── auth.controller.ts
    │   ├── auth.service.ts
    │   ├── dto/                # LoginDto
    │   ├── guards/             # JwtAuthGuard, AdminGuard, LocalAuthGuard
    │   └── strategies/         # JwtStrategy, LocalStrategy
    │
    ├── usuarios/               # CRUD de usuarios
    │   ├── usuarios.module.ts
    │   ├── usuarios.controller.ts
    │   ├── usuarios.service.ts
    │   ├── entities/           # usuario.entity.ts
    │   └── dto/                # create, update, reset-token, reset-password
    │
    ├── rol/                    # CRUD de roles
    │   ├── rol.module.ts
    │   ├── rol.controller.ts
    │   ├── rol.service.ts
    │   ├── entities/           # rol.entity.ts
    │   └── dto/                # create, update
    │
    ├── datos_paciente/         # CRUD de pacientes
    │   ├── datos_paciente.module.ts
    │   ├── datos_paciente.controller.ts
    │   ├── datos_paciente.service.ts
    │   ├── entities/           # datos_paciente.entity.ts
    │   └── dto/                # create, update
    │
    ├── datos_maternos/         # Datos maternos
    │   ├── datos_maternos.module.ts
    │   ├── datos_maternos.controller.ts
    │   ├── datos_maternos.service.ts
    │   ├── entities/           # datos_materno.entity.ts
    │   └── dto/                # create, update
    │
    ├── historia_familiar/      # Historia familiar
    │   ├── historia_familiar.module.ts
    │   ├── historia_familiar.controller.ts
    │   ├── historia_familiar.service.ts
    │   ├── entities/           # historia_familiar.entity.ts
    │   └── dto/                # create, update
    │
    ├── enfermedades/           # Enfermedades del paciente
    │   ├── enfermedades.module.ts
    │   ├── enfermedades.controller.ts
    │   ├── enfermedades.service.ts
    │   ├── entities/           # enfermedad.entity.ts (+ enfermerade.entity.ts obsoleto)
    │   └── dto/                # create, update (+ versiones obsoletas)
    │
    ├── nacimiento_desarrollo/  # Nacimiento y desarrollo
    │   ├── nacimiento_desarrollo.module.ts
    │   ├── nacimiento_desarrollo.controller.ts
    │   ├── nacimiento_desarrollo.service.ts
    │   ├── entities/           # nacimiento_desarrollo.entity.ts
    │   └── dto/                # create, update
    │
    ├── info_vacuna/            # Catálogo de vacunas
    │   ├── info_vacuna.module.ts
    │   ├── info_vacuna.controller.ts
    │   ├── info_vacuna.service.ts
    │   ├── entities/           # info_vacuna.entity.ts
    │   └── dto/                # create, update
    │
    ├── datos_vacuna/           # Vacunas aplicadas al paciente
    │   ├── datos_vacuna.module.ts
    │   ├── datos_vacuna.controller.ts
    │   ├── datos_vacuna.service.ts
    │   ├── entities/           # datos_vacuna.entity.ts
    │   └── dto/                # create, update
    │
    ├── examen_fisico/          # Examen físico
    │   ├── examen_fisico.module.ts
    │   ├── examen_fisico.controller.ts
    │   ├── examen_fisico.service.ts
    │   ├── entities/           # examen_fisico.entity.ts
    │   └── dto/                # create, update
    │
    ├── tipo_cita/              # Tipos de cita
    │   ├── tipo_cita.module.ts
    │   ├── tipo_cita.controller.ts
    │   ├── tipo_cita.service.ts
    │   ├── entities/           # tipo_cita.entity.ts
    │   └── dto/                # create, update
    │
    ├── consultorio/            # Consultorios
    │   ├── consultorio.module.ts
    │   ├── consultorio.controller.ts
    │   ├── consultorio.service.ts
    │   ├── entities/           # consultorio.entity.ts
    │   └── dto/                # create, update
    │
    ├── citas/                  # Citas médicas
    │   ├── citas.module.ts
    │   ├── citas.controller.ts
    │   ├── citas.service.ts
    │   ├── entities/           # cita.entity.ts
    │   └── dto/                # create (complejo, con validación condicional), update
    │
    ├── control_vista/          # Permisos de páginas por rol
    │   ├── control_vista.module.ts
    │   ├── control_vista.controller.ts
    │   ├── control_vista.service.ts
    │   ├── entities/           # control_vista.entity.ts
    │   └── dto/                # create, update
    │
    ├── reportes/               # Reportes (sin entity)
    │   ├── reportes.module.ts
    │   └── reportes.controller.ts  # Usa repositorios directamente
    │
    ├── backups/                # Backups (sin entity)
    │   ├── backups.module.ts
    │   └── backups.controller.ts  # Usa DataSource directamente
    │
    └── seed/                   # Datos iniciales
        ├── seed.module.ts
        ├── seed.controller.ts
        ├── seed.service.ts     # run() + clearAllTables()
        └── data/               # Datos estáticos por tabla
            ├── roles.seed.ts
            ├── usuarios.seed.ts
            ├── pacientes.seed.ts
            ├── maternos.seed.ts
            ├── historia_familiar.seed.ts
            ├── enfermedades.seed.ts
            ├── nacimiento_desarrollo.seed.ts
            ├── info_vacuna.seed.ts
            ├── datos_vacuna.seed.ts
            ├── examen_fisico.seed.ts
            ├── tipo_cita.seed.ts
            ├── consultorio.seed.ts
            ├── citas.seed.ts
            └── control_vista.seed.ts
```

---

## 2. Patrón por módulo

Cada módulo de negocio sigue esta estructura estándar:

```
modulo/
├── modulo.module.ts      ← @Module({ imports, controllers, providers, exports })
├── modulo.controller.ts  ← @Controller(), rutas HTTP, decoradores Swagger
├── modulo.service.ts     ← @Injectable(), lógica de negocio
├── entities/
│   └── entidad.entity.ts ← @Entity(), columnas y relaciones
└── dto/
    ├── create-entidad.dto.ts   ← class-validator decorators
    └── update-entidad.dto.ts   ← PartialType(CreateEntidadDto)
```

### Excepciones al patrón

| Módulo | Diferencia |
|---|---|
| `reportes/` | Sin entity, sin service, sin DTOs. Controlador usa repositorios directamente |
| `backups/` | Sin entity, sin service, sin DTOs. Controlador usa `DataSource` directamente |
| `seed/` | Sin entity. Tiene service con `run()` + `clearAllTables()`. Carpeta `data/` con datos estáticos |
| `auth/` | Sin entity, sin DTOs de CRUD. Tiene `strategies/` y `guards/` |
| `common/` | Código compartido: interfaces y helpers de paginación |

---

## 3. Flujo de una petición

```
Cliente (Next.js)
    │
    ▼
main.ts
  ├── setGlobalPrefix('api')
  ├── enableCors({ origin: FRONT_URL })
  ├── useGlobalPipes(ValidationPipe)
  │
  ▼
app.module.ts → Controlador
    │
    ├── Guards (opcional)
    │   ├── JwtAuthGuard → ¿Token válido?
    │   └── AdminGuard → ¿Rol = Administrador?
    │
    ▼
Controlador
    ├── @Body() → DTO → ValidationPipe (whitelist + forbidNonWhitelisted)
    │
    ▼
Servicio
    ├── Inyecta repositorio TypeORM
    ├── Lógica de negocio
    └── Guarda/consulta en BD
    │
    ▼
Controlador → Respuesta JSON
```

---

## 4. Dependencias entre módulos

```
app.module.ts
├── ConfigModule.forRoot({ isGlobal: true })
├── TypeOrmModule.forRootAsync(...)
│
├── UsuariosModule ──► RolModule (usa Rol entity)
├── AuthModule ──► UsuariosModule (forwardRef)
│   └── JwtModule (global)
│
├── SeedModule ──► Todos los módulos
│   (importa TypeOrmModule.forFeature de todas las entidades)
│
├── DatosPacienteModule     (independiente)
├── DatosMaternosModule     (independiente)
├── HistoriaFamiliarModule  ──► DatosPacienteModule
├── EnfermedadesModule      ──► DatosPacienteModule
├── NacimientoDesarrolloModule ──► DatosPacienteModule
├── InfoVacunaModule        (independiente)
├── DatosVacunaModule       ──► DatosPacienteModule + InfoVacunaModule
├── ExamenFisicoModule      ──► DatosPacienteModule
├── TipoCitaModule          (independiente)
├── ConsultorioModule       (independiente)
├── CitasModule             ──► DatosPacienteModule + TipoCitaModule + ConsultorioModule
├── ControlVistaModule      ──► RolModule
├── ReportesModule          (independiente, usa repositorios directos)
└── BackupsModule           (independiente, usa DataSource directo)
```

---

## 5. Convenciones

### Nomenclatura

| Elemento | Convención | Ejemplo |
|---|---|---|
| Módulos | `PascalCaseModule` | `UsuariosModule` |
| Controladores | `PascalCaseController` | `UsuariosController` |
| Servicios | `PascalCaseService` | `UsuariosService` |
| Entidades | `PascalCase` (singular) | `Usuario`, `DatosPaciente` |
| DTOs | `CreateXDto`, `UpdateXDto` | `CreateUsuarioDto` |
| Archivos | `kebab-case` | `create-usuario.dto.ts` |
| Rutas | `kebab-case` | `/datos-paciente`, `/historia-familiar` |

### Decoradores estándar por capa

**Controlador:**
- `@Controller('ruta')`
- `@ApiTags('Grupo')`
- `@UseGuards(JwtAuthGuard)` (class-level en la mayoría)
- Por método: `@Post()`, `@Get()`, `@Patch()`, `@Delete()`
- `@ApiOperation({ summary })`, `@ApiResponse({ status, description })`

**Servicio:**
- `@Injectable()`
- Inyecta `@InjectRepository(Entity)` repositorios
- Métodos: `create()`, `findAll()`, `findOne()`, `update()`, `remove()`

**Entidad:**
- `@Entity({ name: 'tabla' })`
- `@PrimaryGeneratedColumn({ type: 'int' })` o `'uuid'`
- `@Column({ type, length, nullable, default })`
- `@ManyToOne(() => Entity)`, `@JoinColumn({ name: 'fk_col' })`
- `@CreateDateColumn()`, `@UpdateDateColumn()`

**DTO:**
- `class-validator`: `@IsNotEmpty()`, `@IsString()`, `@IsOptional()`, `@MaxLength()`, `@IsInt()`
- `UpdateDto extends PartialType(CreateDto)`

---

## 6. Configuración global en `main.ts`

| Configuración | Valor | Propósito |
|---|---|---|
| `setGlobalPrefix` | `api` | Todas las rutas bajo `/api/...` |
| `enableCors` | `FRONT_URL` | Permite peticiones del frontend |
| `ValidationPipe` | `whitelist + forbidNonWhitelisted` | Valida y limpia inputs |
| `SwaggerModule` | `/api/docs` | Documentación interactiva |
| `listen` | `PORT` (3000) | Puerto del servidor |

---

## 7. Librerías externas principales

| Librería | Propósito |
|---|---|
| `@nestjs/common` | Decoradores, guards, pipes, excepciones |
| `@nestjs/core` | NestFactory, módulos |
| `@nestjs/config` | Variables de entorno |
| `@nestjs/jwt` | JWT signing/verification |
| `@nestjs/passport` | Integración Passport |
| `@nestjs/swagger` | Documentación OpenAPI |
| `@nestjs/typeorm` | Integración TypeORM |
| `@nestjs/mapped-types` | PartialType (usado en rol) |
| `typeorm` | ORM |
| `passport` / `passport-jwt` / `passport-local` | Estrategias de autenticación |
| `bcryptjs` | Hashing de contraseñas |
| `class-validator` / `class-transformer` | Validación de DTOs |
| `uuid` | Generación de UUIDs |
| `reflect-metadata` | Decorators en TypeScript |

*Documento generado para el proyecto Control Pacientes Pediátrico.*
