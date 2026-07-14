# Seed — Datos Iniciales

## 1. ¿Qué es el Seed?

El seed es un sistema que **puebla la base de datos con datos iniciales** al arrancar el proyecto por primera vez: roles, usuarios, pacientes, citas, vacunas, etc.

Esto permite trabajar con datos reales desde el primer momento sin tener que cargarlos manualmente.

---

## 2. Arquitectura

```
seed.module.ts          → Importa todos los repositorios necesarios
seed.controller.ts      → POST /api/seed  y  DELETE /api/seed
seed.service.ts         → Lógica principal: run() y clearAllTables()
seed/data/*.seed.ts     → Datos estáticos de cada tabla
```

---

## 3. Módulo `SeedModule`

**Archivo:** `seed.module.ts`

```typescript
@Module({
  imports: [
    TypeOrmModule.forFeature([
      Rol, Usuario, DatosPaciente, DatosMaterno, HistoriaFamiliar,
      Enfermedad, NacimientoDesarrollo, InfoVacuna, DatosVacuna,
      ExamenFisico, TipoCita, Consultorio, Cita, ControlVista,
    ]),
  ],
  controllers: [SeedController],
  providers: [SeedService],
})
```

- Importa las 14 entidades para tener sus repositorios disponibles
- No se registra como global; se importa solo en `AppModule`

---

## 4. Controlador `SeedController`

**Archivo:** `seed.controller.ts`

| Método | Endpoint | Acción |
|---|---|---|
| `POST` | `/api/seed` | Ejecuta `run()` — inserta todos los datos |
| `DELETE` | `/api/seed` | Ejecuta `clearAllTables()` — vacía todas las tablas |

> **Importante:** No hay guards. Cualquiera puede ejecutar el seed. En producción deberían protegerse (ej: solo admin, solo en desarrollo).

---

## 5. SeedService — `run()`

### 5.1 Orden de inserción

El orden es crítico por las **claves foráneas**:

```
 1. roles                     ← no depende de nadie
 2. usuarios                  ← FK → roles.id_rol
 3. datos_paciente            ← no depende de nadie (id_num_historia autogenerado)
 4. datos_maternos            ← no depende de nadie (PK natural: cedula)
 5. historia_familiar         ← FK → datos_paciente.id
 6. enfermedades              ← FK → datos_paciente.id
 7. nacimiento_desarrollo     ← FK → datos_paciente.id
 8. info_vacuna               ← lookup table (independiente)
 9. datos_vacuna              ← FKs → datos_paciente.id + info_vacuna.id
10. examen_fisico             ← FK → datos_paciente.id
11. tipo_cita                 ← lookup table (independiente)
12. consultorio               ← lookup table (independiente)
13. citas                     ← FKs → datos_paciente.id + tipo_cita.id + consultorio.id
14. control_vista             ← FK → rol.id_rol
```

### 5.2 Mecanismo "skip if exists"

Cada método privado (`seedRoles()`, `seedUsers()`, etc.) cuenta los registros existentes antes de insertar:

```typescript
const existing = await this.usuarioRepo.count();
if (existing > 0) {
  this.logger.log('Ya existen usuarios, se omite seed');
  return;
}
```

Esto hace que el seed sea **idempotente**: ejecutarlo múltiples veces no duplica datos.

### 5.3 Manejo de FKs en seed

Las relaciones FK se establecen mediante el patrón `as any` de TypeORM:

**FK por ID (int):**
```typescript
// historia_familiar → datos_paciente (por id int)
paciente: { id: data.id_num_historia } as any

// datos_vacuna → info_vacuna (por id int)
vacuna: { id: data.id_vacuna } as any

// citas → tipo_cita, consultorio, paciente
tipoCita: { id: data.tipo_cita_id } as any
consultorio: { id: data.consultorio_id } as any
paciente: data.paciente_id ? ({ id: data.paciente_id } as any) : null
```

**FK por objeto (relación completa):**
```typescript
// usuario → rol (objeto completo)
const rol = roles.find((r) => r.id_rol === data.rol.id_rol);
return this.usuarioRepo.create({ ...data, rol });
```

### 5.4 Generación de UUID

```typescript
import { v4 as uuidv4 } from 'uuid';
// ...
const pacientes = pacientesSeedData.map((data) =>
  this.pacienteRepo.create({ ...data, id_num_historia: uuidv4() }),
);
```

Cada paciente recibe un UUID único como `id_num_historia`.

---

## 6. SeedService — `clearAllTables()`

```typescript
async clearAllTables() {
  const queryRunner = this.dataSource.createQueryRunner();
  await queryRunner.connect();
  try {
    await queryRunner.query('SET session_replication_role = replica;');
    // TRUNCATE en orden inverso de dependencias
    await queryRunner.query('TRUNCATE TABLE citas CASCADE;');
    // ... (12 tablas más)
    await queryRunner.query('TRUNCATE TABLE roles CASCADE;');
    await queryRunner.query('SET session_replication_role = origin;');
  } finally {
    await queryRunner.release();
  }
}
```

### ¿Por qué `session_replication_role = replica`?

Desactiva temporalmente los **triggers de FK** para permitir truncar en cualquier orden sin violar restricciones. Luego se restaura con `= origin`.

### Orden de truncate (inverso al insert):

```
citas → consultorio → tipo_cita → examen_fisico → datos_vacuna →
info_vacuna → nacimiento_desarrollo → enfermedades → historia_familiar →
datos_maternos → datos_paciente → control_vista → usuarios → roles
```

---

## 7. Archivos de datos (`seed/data/`)

### 7.1 `roles.seed.ts`

```typescript
export const rolesSeedData = [
  { rol_user: 'Administrador' },  // id_rol = 1
  { rol_user: 'Doctor' },          // id_rol = 2
  { rol_user: 'Secretaria' },      // id_rol = 3
];
```

### 7.2 `usuarios.seed.ts`

| Usuario | Rol | Password (hash bcrypt) |
|---|---|---|
| `admin` | Administrador (1) | `admin123` |
| `tecnico1` | Doctor (2) | `admin123` |
| `operador1` | Secretaria (3) | `admin123` |

> El hash corresponde a la contraseña en texto plano `admin123`.

### 7.3 `pacientes.seed.ts`

2 pacientes de ejemplo:
- Luis Pérez (15-03-2020) — cédula representante V-12345678
- Ana García (22-07-2021) — cédula representante V-23456789

### 7.4 `maternos.seed.ts`

Datos maternos referenciados por `cedula` (PK natural):
- V-87654321 (madre de Luis)
- V-98765432 (madre de Ana)

### 7.5 `historia_familiar.seed.ts`

Historial del paciente 1 (Luis):
- Padre: Juan Pérez — Hipertensión arterial
- Madre: Sofía Pérez — Diabetes tipo 2

### 7.6 `enfermedades.seed.ts`

Enfermedades del paciente 1:
- Asma bronquial (Salbutamol + Fluticasona)
- Dermatitis atópica (Hidrocortisona 1%)

### 7.7 `nacimiento_desarrollo.seed.ts`

Registro de nacimiento del paciente 1:
- Término: 39 semanas, parto vaginal, peso 3200g, talla 50cm
- Apgar 9/10, grupo O+, alimentación materna exclusiva
- Hitos: camino a los 12 meses, primeras palabras a los 10 meses

### 7.8 `info_vacuna.seed.ts`

15 vacunas del esquema regular:
BCG, Hepatitis B, Pentavalente, Rotavirus, Neumococo, Polio, SRP, Varicela, Hepatitis A, Influenza, COVID-19, Fiebre Amarilla, Meningococo, VPH, Tdap

### 7.9 `datos_vacuna.seed.ts`

Registros de vacunación del paciente 1:
- Pentavalente (vacuna id=3): completo con refuerzo
- Rotavirus (vacuna id=4): dosis 1-3 aplicadas, refuerzo pendiente

### 7.10 `examen_fisico.seed.ts`

Examen físico completo del paciente 1:
- Peso 12.5kg, talla 90cm, temperatura 36.5°C, pulso 90ppm
- Todos los sistemas: normocefálico, ojos/oidos/nariz normales, etc.

### 7.11 `tipo_cita.seed.ts`

5 tipos de cita:

| Nombre | Duración |
|---|---|
| Consulta General | 30 min |
| Control de Crecimiento | 30 min |
| Vacunación | 20 min |
| Consulta Especialista | 45 min |
| Urgencia | 30 min |

### 7.12 `consultorio.seed.ts`

3 consultorios:
- Consultorio 1 (principal), Consultorio 2 (secundario), Consultorio 3 (vacunación)

### 7.13 `citas.seed.ts`

3 citas de ejemplo:
- 02/07/2026 08:00 — Paciente 1, Consulta General, Consultorio 1
- 02/07/2026 09:00 — Paciente 2, Control Crecimiento, Consultorio 1
- 03/07/2026 08:00 — Paciente nuevo (sin registro), Vacunación, Consultorio 3

La tercera cita incluye datos completos del paciente nuevo (nombres, apellidos, cédula representante, etc.) porque las citas permiten registrar pacientes nuevos que aún no están en el sistema.

### 7.14 `control_vista.seed.ts`

Define qué páginas ve cada rol:

| Página | Admin | Doctor | Secretaria |
|---|---|---|---|
| `/`, `/pacientes`, `/citas`, `/vacunas`, `/reportes`, `/consultorio`, `/tipo-citas`, `/info-vacunas` | ✓ | ✓ | ✓ |
| `/backups`, `/control-vistas`, `/usuarios`, `/roles` | ✓ | ✗ | ✗ |

```typescript
const visible = rol.rol_user === 'Administrador'
  ? true
  : !['/backups', '/control-vistas', '/usuarios', '/roles'].includes(pagina);
```

---

## 8. Flujo de uso

### Primera vez (base de datos vacía)

```bash
# 1. Iniciar PostgreSQL
docker compose up -d

# 2. Iniciar backend
bun run start:dev

# 3. Ejecutar seed
curl -X POST http://localhost:3000/api/seed
```

### Reset completo

```bash
# 1. Limpiar datos
curl -X DELETE http://localhost:3000/api/seed

# 2. Volver a sembrar
curl -X POST http://localhost:3000/api/seed
```

O directamente:

```bash
curl -X DELETE http://localhost:3000/api/seed
curl -X POST http://localhost:3000/api/seed
```

---

## 9. Diagrama de dependencias FK

```
roles ──► usuarios
            │
            ▼
         datos_paciente  ◄── historia_familiar
            │             ◄── enfermedades
            │             ◄── nacimiento_desarrollo
            │             ◄── examen_fisico
            │             ◄── datos_vacuna  ◄── info_vacuna
            │             ◄── citas         ◄── tipo_cita
            │                               ◄── consultorio
            │
         control_vista ◄── roles
```

---

## 10. Comandos útiles

```bash
# Seed
curl -X POST http://localhost:3000/api/seed

# Limpiar todo
curl -X DELETE http://localhost:3000/api/seed

# Verificar seed (contar registros)
docker exec -it pacientes_db psql -U postgres -d CompanyControlDB -c "\dt+"
docker exec -it pacientes_db psql -U postgres -d CompanyControlDB -c "SELECT COUNT(*) FROM usuarios;"
```

*Documento generado para el proyecto Control Pacientes Pediátrico.*
