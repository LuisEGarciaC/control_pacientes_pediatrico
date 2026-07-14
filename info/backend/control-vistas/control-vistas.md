# Control de Vistas — Backend

## 1. ¿Qué es Control de Vistas?

Es un sistema de **permisos por página** que permite definir qué páginas puede ver cada rol. No es un sistema de roles tradicional (Admin/Doctor/Secretaria), sino un control granular: cada rol tiene un registro por cada página del frontend con un booleano `visible`.

---

## 2. Entidad

**Archivo:** `entities/control_vista.entity.ts`

```typescript
@Entity({ name: 'control_vista' })
export class ControlVista {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @ManyToOne(() => Rol)
  @JoinColumn({ name: 'rol_id' })
  rol!: Rol;

  @Column({ type: 'int' })
  rol_id!: number;

  @Column({ length: 100 })
  pagina!: string;           // ← Ruta del frontend: '/pacientes', '/citas', etc.

  @Column({ type: 'boolean', default: true })
  visible!: boolean;          // ← Si el rol puede ver esta página
}
```

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | `int` (PK, auto) | Identificador único |
| `rol_id` | `int` (FK → `roles.id_rol`) | Rol al que aplica el permiso |
| `pagina` | `varchar(100)` | Ruta de la página en el frontend (ej: `/usuarios`) |
| `visible` | `boolean` (default: `true`) | Si el rol puede ver esta página |

---

## 3. Módulo

**Archivo:** `control_vista.module.ts`

```typescript
@Module({
  imports: [TypeOrmModule.forFeature([ControlVista])],
  controllers: [ControlVistaController],
  providers: [ControlVistaService],
  exports: [TypeOrmModule],
})
export class ControlVistaModule {}
```

- Sigue el patrón estándar: module → controller → service → entity
- Exporta `TypeOrmModule` por si otros módulos necesitan el repo

---

## 4. Controlador

**Archivo:** `control_vista.controller.ts`

**Ruta:** `/api/control-vista`
**Guard:** `@UseGuards(JwtAuthGuard)` (class-level)

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/control-vista` | Crear permiso (rol_id + pagina + visible) |
| `GET` | `/control-vista` | Listar todos los permisos (con relación `rol`) |
| `GET` | `/control-vista/rol/:rolId` | Obtener permisos de un rol específico |
| `PATCH` | `/control-vista/bulk` | Actualizar múltiples permisos en masa |
| `PATCH` | `/control-vista/:id` | Actualizar un permiso (solo `visible`) |
| `DELETE` | `/control-vista/:id` | Eliminar un permiso |

---

## 5. Servicio

**Archivo:** `control_vista.service.ts`

### Métodos

| Método | Descripción |
|---|---|
| `create(dto)` | Crea permiso, valida duplicado (mismo rol + página) |
| `findAll()` | Todos los permisos con `relations: { rol: true }`, ordenados por `id` |
| `findByRol(rolId)` | Permisos de un rol, ordenados por `pagina` |
| `findOne(id)` | Permiso por ID con relación `rol` |
| `update(id, dto)` | Actualiza `visible` (único campo modificable) |
| `bulkUpdate(updates)` | Actualiza múltiples permisos en un solo llamado |
| `remove(id)` | Elimina permiso |

### bulkUpdate

```typescript
async bulkUpdate(updates: { id: number; visible: boolean }[]) {
  for (const u of updates) {
    await this.repo.update(u.id, { visible: u.visible });
  }
  return { message: 'Permisos actualizados correctamente' };
}
```

Recibe un array de `{ id, visible }` y ejecuta un `UPDATE` por cada uno. Se usa desde el frontend cuando se guardan todos los cambios de la matriz de permisos.

### Validación de duplicado

```typescript
async create(dto: CreateControlVistaDto) {
  const existing = await this.repo.findOne({
    where: { rol_id: dto.rol_id, pagina: dto.pagina },
  });
  if (existing) {
    throw new ConflictException('Ya existe un registro para este rol y página');
  }
  // ...
}
```

No puede haber dos permisos para el mismo rol + página.

---

## 6. DTOs

### CreateControlVistaDto

```typescript
export class CreateControlVistaDto {
  @IsNotEmpty() @IsInt() rol_id!: number;
  @IsNotEmpty() @IsString() @MaxLength(100) pagina!: string;
  @IsOptional() @IsBoolean() visible?: boolean;
}
```

### UpdateControlVistaDto

```typescript
export class UpdateControlVistaDto {
  @IsOptional() @IsBoolean() visible?: boolean;
}
```

Solo permite actualizar `visible`. No se puede cambiar el rol ni la página.

---

## 7. Seed data

**Archivo:** `seed/data/control_vista.seed.ts`

```typescript
export const paginas = [
  '/', '/pacientes', '/pacientes/nuevo', '/citas', '/citas/nueva',
  '/vacunas', '/reportes',
  '/usuarios', '/roles', '/info-vacunas', '/consultorio', '/tipo-citas',
  '/backups', '/control-vistas',
];

export const controlVistaSeedData = (roles) => {
  for (const rol of roles) {
    for (const pagina of paginas) {
      const visible = rol.rol_user === 'Administrador'
        ? true
        : !['/backups', '/control-vistas', '/usuarios', '/roles'].includes(pagina);
      data.push({ rol_id: rol.id_rol, pagina, visible });
    }
  }
};
```

### Matriz de permisos por defecto

| Página | Admin | Doctor | Secretaria |
|---|---|---|---|
| `/` | ✓ | ✓ | ✓ |
| `/pacientes` | ✓ | ✓ | ✓ |
| `/pacientes/nuevo` | ✓ | ✓ | ✓ |
| `/citas` | ✓ | ✓ | ✓ |
| `/citas/nueva` | ✓ | ✓ | ✓ |
| `/vacunas` | ✓ | ✓ | ✓ |
| `/reportes` | ✓ | ✓ | ✓ |
| `/usuarios` | ✓ | ✗ | ✗ |
| `/roles` | ✓ | ✗ | ✗ |
| `/info-vacunas` | ✓ | ✓ | ✓ |
| `/consultorio` | ✓ | ✓ | ✓ |
| `/tipo-citas` | ✓ | ✓ | ✓ |
| `/backups` | ✓ | ✗ | ✗ |
| `/control-vistas` | ✓ | ✗ | ✗ |

---

## 8. Integración con el frontend

### Flujo

```
1. Usuario hace login → AuthProvider guarda token
2. Header detecta autenticación → fetch GET /api/control-vista/rol/{rolId}
3. Header construye Set<string> con páginas visibles
4. Nav filtra los links según el Set
5. Si el Set está vacío (seed no ejecutado) → muestra todos los links (fallback)
```

### Header.tsx

```typescript
useEffect(() => {
  if (isAuthenticated && user) {
    fetchPermissions();
  }
}, [isAuthenticated, user, fetchPermissions]);

async function fetchPermissions() {
  const data = await apiFetch<Permiso[]>(`/api/control-vista/rol/${rolId}`);
  const visible = new Set(data.filter((p) => p.visible).map((p) => p.pagina));
  setVisiblePages(visible);
}

const filterLinksByPermissions = (links) => {
  if (!visiblePages || visiblePages.size === 0) return links; // fallback
  // Filtra links y children según visiblePages
};
```

### Control de Vistas Page (Frontend)

La página `/control-vistas` muestra una matriz:
- **Filas:** páginas (14 rutas)
- **Columnas:** roles (Admin, Doctor, Secretaria)
- **Celdas:** toggle (Eye / EyeOff) para alternar visibilidad
- **Botón:** "Guardar cambios" → `PATCH /api/control-vista/bulk`

---

## 9. Endpoints

| Método | Ruta | Body | Respuesta |
|---|---|---|---|
| `GET` | `/api/control-vista/rol/:rolId` | — | `[{ id, rol_id, pagina, visible }]` |
| `PATCH` | `/api/control-vista/bulk` | `[{ id, visible }]` | `{ message }` |

---

## 10. Relación con Roles

El módulo `ControlVista` depende de `Rol` mediante una relación `@ManyToOne`. Cada permiso pertenece a un rol. La tabla `control_vista` no almacena el nombre del rol, solo su `id_rol`.

*Documento generado para el proyecto Control Pacientes Pediátrico.*
