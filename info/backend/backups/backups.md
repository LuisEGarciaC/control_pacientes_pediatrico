# Backups — Exportación de Base de Datos

## 1. ¿Qué es el módulo de Backups?

Es un sistema de **exportación SQL** que permite descargar la estructura y los datos de las tablas seleccionadas. No reemplaza a `pg_dump`, sino que ofrece una alternativa liviana desde la API para backups rápidos y selectivos desde el frontend.

---

## 2. Arquitectura

```
backups.module.ts       → Importa TypeOrmModule
backups.controller.ts   → GET /tables, POST /export
```

**No tiene servicio propio** — toda la lógica está en el controlador usando `DataSource` directamente.

---

## 3. Módulo `BackupsModule`

**Archivo:** `backups.module.ts`

```typescript
@Module({
  imports: [TypeOrmModule],
  controllers: [BackupsController],
})
export class BackupsModule {}
```

- Importa `TypeOrmModule` para tener acceso al `DataSource`
- Sin providers — la lógica está inline en el controlador

---

## 4. Controlador `BackupsController`

**Archivo:** `backups.controller.ts`

- Decorado con `@UseGuards(JwtAuthGuard)` — requiere autenticación
- Protegido, solo usuarios logueados pueden exportar

### Endpoints

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/api/backups/tables` | Lista todas las tablas de `public` |
| `POST` | `/api/backups/export` | Genera archivo SQL con tablas seleccionadas |

---

## 5. `GET /api/backups/tables`

```typescript
@Get('tables')
async getTables() {
  const result = await this.dataSource.query(
    `SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`,
  );
  return result.map((r: { tablename: string }) => r.tablename);
}
```

- Consulta `pg_tables` filtrando por esquema `public`
- Retorna un array de strings: `["citas", "consultorio", "control_vista", ...]`
- Se usa en el frontend para mostrar checkboxes con todas las tablas disponibles

---

## 6. `POST /api/backups/export`

### Parámetros

| Body | Tipo | Descripción |
|---|---|---|
| `tables` | `string[]` | Lista de tablas a exportar (opcional). Si se omite o viene vacío, exporta **todas** |

### Proceso

```
1. Si no se enviaron tablas → consulta pg_tables para obtener todas
2. Por cada tabla:
   a. Agrega comentario "-- Tabla: xxx"
   b. Genera DROP TABLE IF EXISTS ... CASCADE;
   c. Lee information_schema.columns para estructura
   d. Genera CREATE TABLE con tipos, nullable, defaults
   e. Lee todos los registros (SELECT *)
   f. Genera INSERT INTO por cada fila
3. Envía respuesta como archivo .sql
```

### 6.1 Encabezado del archivo

```sql
-- Backup generado el 2026-07-14T12:00:00.000Z
-- Base de datos: CompanyControlDB
```

### 6.2 DROP TABLE

```sql
DROP TABLE IF EXISTS "citas" CASCADE;
```

Usa `CASCADE` para eliminar dependencias si las hay.

### 6.3 CREATE TABLE

```typescript
const colDefs = columns.map((col: any) => {
  let type = col.data_type;
  if (col.character_maximum_length) {
    type += `(${col.character_maximum_length})`;
  }
  if (type === 'integer' && col.column_default?.includes('nextval')) {
    type = 'SERIAL';  // ← auto-increment
  }
  const nullable = col.is_nullable === 'YES' ? '' : ' NOT NULL';
  const def = col.column_default && !col.column_default.includes('nextval')
    ? ` DEFAULT ${col.column_default}`
    : '';
  return `  "${col.column_name}" ${type}${nullable}${def}`;
});
```

| Columna de información | Uso |
|---|---|
| `data_type` | Tipo base (integer, character varying, uuid, timestamp, etc.) |
| `character_maximum_length` | Longitud máxima para varchar (`varchar(255)`) |
| `is_nullable` | Determina `NOT NULL` |
| `column_default` | Valor por defecto (excepto `nextval` que es SERIAL) |

**Detección de SERIAL:** Si el tipo es `integer` y el default contiene `nextval('xxx_seq')`, se escribe `SERIAL` en lugar de `integer`. PostgreSQL recrea automáticamente la secuencia.

### 6.4 INSERT INTO

```typescript
for (const row of rows) {
  const values = columns.map((col: any) => {
    const val = row[col.column_name];
    if (val === null) return 'NULL';
    if (typeof val === 'number') return String(val);
    if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
    if (val instanceof Date) return `'${val.toISOString()}'`;
    if (typeof val === 'string') return `'${val.replace(/'/g, "''")}'`;
    return `'${String(val).replace(/'/g, "''")}'`;
  });
  sql += `INSERT INTO "${safeTable}" (${colNames}) VALUES (${values.join(', ')});\n`;
}
```

| Tipo de valor | Formato SQL |
|---|---|
| `null` | `NULL` |
| `number` | Literal numérico |
| `boolean` | `TRUE` / `FALSE` |
| `Date` | `'2026-07-14T12:00:00.000Z'` |
| `string` | `'texto'` (escapando `'` como `''`) |

### 6.5 Sanitización del nombre de tabla

```typescript
const safeTable = table.replace(/[^a-z0-9_]/gi, '');
if (!safeTable) continue;
```

Elimina cualquier carácter no alfanumérico o guión bajo para prevenir SQL injection en nombres de tabla.

### 6.6 Descarga del archivo

```typescript
res.setHeader('Content-Type', 'application/sql');
res.setHeader('Content-Disposition', `attachment; filename="backup_${new Date().toISOString().slice(0, 10)}.sql"`);
res.send(sql);
```

- Content-Type: `application/sql`
- Nombre del archivo: `backup_2026-07-14.sql`
- Respuesta directa, no JSON

---

## 7. Ejemplo de salida

```sql
-- Backup generado el 2026-07-14T12:00:00.000Z
-- Base de datos: CompanyControlDB

-- Tabla: roles
DROP TABLE IF EXISTS "roles" CASCADE;
CREATE TABLE "roles" (
  "id_rol" SERIAL NOT NULL,
  "rol_user" character varying(255) NOT NULL
);
INSERT INTO "roles" ("id_rol", "rol_user") VALUES (1, 'Administrador');
INSERT INTO "roles" ("id_rol", "rol_user") VALUES (2, 'Doctor');
INSERT INTO "roles" ("id_rol", "rol_user") VALUES (3, 'Secretaria');

-- Tabla: tipo_cita
DROP TABLE IF EXISTS "tipo_cita" CASCADE;
CREATE TABLE "tipo_cita" (
  "id" SERIAL NOT NULL,
  "nombre" character varying(255) NOT NULL,
  "descripcion" character varying(255),
  "duracion_minutos" integer NOT NULL DEFAULT 30
);
INSERT INTO "tipo_cita" ("id", "nombre", "descripcion", "duracion_minutos") VALUES (1, 'Consulta General', 'Consulta pediátrica de rutina', 30);

-- Fin del backup
```

---

## 8. Frontend — Consumo

**Archivo:** `frontend-nextjs/src/app/backups/page.tsx`

### 8.1 Obtener lista de tablas

```
GET /api/backups/tables
→ ["citas", "consultorio", "control_vista", ...]
```

Renderiza checkboxes en una cuadrícula.

### 8.2 Descargar SQL

```
POST /api/backups/export
Body: { tables: ["roles", "usuarios"] }
→ response: archivo .sql (application/sql)
```

Se descarga con `window.open()` o creando un enlace temporal:

```typescript
const blob = await response.blob();
const url = window.URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = 'backup_2026-07-14.sql';
a.click();
window.URL.revokeObjectURL(url);
```

### 8.3 Descargar ZIP

Cuando se seleccionan múltiples tablas, el frontend ofrece descarga **individual** (SQL único con todas las tablas) o **ZIP** (un archivo `.sql` por tabla) usando `jszip@3.10.1`.

---

## 9. Limitaciones

| Aspecto | Limitación |
|---|---|
| **Secuencias** | `SERIAL` se reconstruye, pero no se preserva el valor actual de la secuencia. Al insertar con IDs explícitos funciona igual. |
| **Índices** | No se exportan índices ni constraints adicionales (UNIQUE, CHECK, EXCLUDE). |
| **Vistas** | `pg_tables` solo incluye tablas, no vistas materializadas. |
| **Datos grandes** | Carga todo en memoria. No recomendado para tablas con millones de filas. |
| **FKs** | El orden de las tablas en el archivo SQL importa al restaurar. Si hay violaciones de FK, restaurar en el orden de seed (ver doc de seed). |
| **Funciones/Triggers** | No se exportan funciones, procedimientos almacenados ni triggers. |

---

## 10. Alternativa: `pg_dump`

Para backups completos (índices, FKs, secuencias, funciones):

```bash
# Backup completo
docker exec -t pacientes_db pg_dump -U postgres CompanyControlDB > backup_completo.sql

# Backup solo datos
docker exec -t pacientes_db pg_dump -U postgres --data-only CompanyControlDB > datos.sql

# Backup solo esquema (sin datos)
docker exec -t pacientes_db pg_dump -U postgres --schema-only CompanyControlDB > esquema.sql

# Tabla específica
docker exec -t pacientes_db pg_dump -U postgres --table=usuarios CompanyControlDB > usuarios.sql
```

---

## 11. Comandos útiles

```bash
# Listar tablas desde API
curl -H "Authorization: Bearer <token>" http://localhost:3000/api/backups/tables

# Exportar todas las tablas
curl -X POST -H "Authorization: Bearer <token>" http://localhost:3000/api/backups/export -o backup.sql

# Exportar tablas específicas
curl -X POST -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
  -d '{"tables":["usuarios","roles"]}' \
  http://localhost:3000/api/backups/export -o usuarios_roles.sql
```

*Documento generado para el proyecto Control Pacientes Pediátrico.*
