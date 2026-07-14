# Control de Vistas — Frontend

## 1. ¿Qué es?

Es la implementación frontend del sistema de permisos por página. Consta de dos partes:

1. **Página `/control-vistas`** — Interfaz admin para gestionar qué páginas ve cada rol
2. **Filtro en Header/Nav** — Consume los permisos y oculta/muestra links de navegación

---

## 2. Página `/control-vistas`

**Archivo:** `src/app/control-vistas/page.tsx`

### UI

```
┌──────────────────────────────────────────────────────────┐
│  Control de Vistas                       [Guardar cambios]│
│  Gestionar permisos de acceso por rol y página            │
├────────────┬──────────┬──────────┬────────────────────────┤
│  Página     │  Admin   │  Doctor  │  Secretaria            │
├────────────┼──────────┼──────────┼────────────────────────┤
│  /         │  👁️      │  👁️      │  👁️                    │
│  /pacientes │  👁️      │  👁️      │  👁️                    │
│  /usuarios │  👁️      │  🙈      │  🙈                    │
│  /backups  │  👁️      │  🙈      │  🙈                    │
│  ...       │          │          │                        │
└────────────┴──────────┴──────────┴────────────────────────┘
  👁️ Visible    🙈 Oculto    Click para alternar
```

### Componentes visuales

- **Matriz** de 14 filas (páginas) × 3 columnas (roles)
- **Toggle** por celda: icono `Eye` (verde) / `EyeOff` (rojo)
- **Fila pegajosa** izquierda con ruta + label legible
- **Indicador** "Cambios sin guardar" cuando hay modificaciones
- **Botón** "Guardar cambios" con estado de carga

### pageLabels

```typescript
const pageLabels: Record<string, string> = {
  '/': 'Inicio',
  '/pacientes': 'Pacientes',
  '/pacientes/nuevo': 'Nuevo paciente',
  '/citas': 'Citas',
  '/citas/nueva': 'Nueva cita',
  '/vacunas': 'Vacunas',
  '/reportes': 'Reportes',
  '/usuarios': 'Usuarios',
  '/roles': 'Roles',
  '/info-vacunas': 'Info Vacunas',
  '/consultorio': 'Consultorio',
  '/tipo-citas': 'Tipo Cita',
  '/backups': 'Backups',
  '/control-vistas': 'Control de Vistas',
};
```

### Flujo

```
1. Mount → GET /api/control-vista (todos los permisos)
            GET /api/roles (todos los roles)

2. Usuario hace clic en toggle → actualiza estado local
   → setHasChanges(true)

3. Usuario hace clic "Guardar cambios"
   → PATCH /api/control-vista/bulk
   → body: [{ id, visible }]
   → setHasChanges(false)
```

### Orden de páginas

```typescript
const order = ['/', '/pacientes', '/pacientes/nuevo', '/citas', '/citas/nueva',
  '/vacunas', '/reportes', '/usuarios', '/roles', '/info-vacunas',
  '/consultorio', '/tipo-citas', '/backups', '/control-vistas'];
```

### Estados

| Estado | UI |
|---|---|
| Cargando | Spinner centrado |
| No autenticado | Redirección a `/login` |
| Datos cargados | Tabla matriz con toggles |
| Sin cambios | Botón "Guardar cambios" deshabilitado |
| Con cambios | Botón "Guardar cambios" habilitado + indicador |
| Guardando | Spinner en botón + "Guardando..." |

---

## 3. Consumo en Header / Nav

**Archivo:** `src/components/layout/Header.tsx`

### Filtro de permisos

```typescript
// 1. Fetch permisos del rol actual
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
```

### FilterLinksByPermissions

```typescript
const filterLinksByPermissions = (links) => {
  if (!visiblePages || visiblePages.size === 0) return links; // fallback

  return links
    .map((link) => {
      if (link.href && !visiblePages.has(link.href)) return null;
      if (link.children) {
        const filteredChildren = link.children.filter((child) => {
          if (!child.href) return true;
          return visiblePages.has(child.href);
        });
        if (filteredChildren.length === 0) return null;
        return { ...link, children: filteredChildren };
      }
      return link;
    })
    .filter(Boolean);
};
```

### Definición de navLinks

```typescript
const navLinks = [
  { href: "/", label: "Inicio" },

  // Dropdown: Pacientes → /pacientes, /pacientes/nuevo
  { label: "Pacientes", href: "/pacientes", dropdownId: "pacientes", children: [...] },

  // Dropdown: Control Consulta → /pacientes
  { label: "Control Consulta", dropdownId: "consulta", children: [...] },

  // Dropdown: Citas → /citas, /citas/nueva
  { label: "Citas", href: "/citas", dropdownId: "citas", children: [...] },

  // Dropdown: Vacunas → /vacunas
  { label: "Vacunas", href: "/vacunas", dropdownId: "vacunas", children: [...] },

  // Dropdown: Reportes (adminOnly) → /reportes
  { label: "Reportes", href: "/reportes", dropdownId: "reportes", adminOnly: true, children: [...] },

  // Dropdown: Sistemas (adminOnly) → Usuarios, Roles, Info Vacunas, etc.
  { label: "Sistemas", href: "/usuarios", dropdownId: "sistemas", adminOnly: true, children: [
    { href: "/usuarios", label: "Usuarios", adminOnly: true },
    { href: "/roles", label: "Roles", adminOnly: true },
    { href: "/info-vacunas", label: "Info Vacunas", adminOnly: true },
    { href: "/consultorio", label: "Consultorio", adminOnly: true },
    { href: "/tipo-citas", label: "Tipo Cita", adminOnly: true },
    { href: "/backups", label: "Backups", adminOnly: true },
    { href: "/control-vistas", label: "Control de Vistas", adminOnly: true },
  ]},
];
```

### Jerarquía de filtros

Los links pasan por **3 filtros** consecutivos:

```
1. isAuthenticated → Oculta todos los links si no hay sesión (excepto /)
2. adminOnly → Oculta links solo para admin si el usuario no es admin
3. visiblePages → Oculta páginas según permisos del rol (desde API)
```

---

## 4. Flujo completo

```
1. Usuario se autentica → AuthProvider.setUser()
2. Header detecta user
3. useEffect → fetchPermissions()
4. GET /api/control-vista/rol/{rolId}
5. Set<string> con páginas visibles
6. filterLinksByPermissions() sobre navLinks
7. Nav renderiza solo links filtrados
8. Usuario va a /control-vistas (admin)
9. Matriz de toggles → modifica → Guardar
10. PATCH /api/control-vista/bulk
11. Header refetchea permisos → nav se actualiza
```

---

## 5. Fallback (seed no ejecutado)

```typescript
if (!visiblePages || visiblePages.size === 0) return links;
```

Si `visiblePages` es `null` (error de fetch) o está vacío (seed no ejecutado), se muestran **todos** los links. Esto evita que la navegación se rompa antes de ejecutar el seed.

---

## 6. Diferencia entre adminOnly y control-vistas

| Mecanismo | Dónde se define | Qué controla |
|---|---|---|
| `adminOnly: true` | Hardcodeado en `navLinks` | Links de administración (Usuarios, Roles, etc.) |
| `control-vistas` | Seed data / API | Visibilidad de cualquier página por rol |

El `adminOnly` es un filtro estático por código. `control-vistas` es dinámico y configurable desde la UI.

*Documento generado para el proyecto Control Pacientes Pediátrico.*
