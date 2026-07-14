# Componentes — Catálogo y Estructura

## 1. Estructura de directorios

```
src/components/
├── auth/
│   ├── LoginForm.tsx         ← Formulario de inicio de sesión
│   └── RegisterForm.tsx      ← Formulario de registro
│
├── layout/
│   ├── Header.tsx            ← Header sticky con logo, nav, user info
│   ├── Nav.tsx               ← Navegación con dropdowns (desktop + mobile)
│   ├── Footer.tsx            ← Footer simple
│   ├── ThemeToggle.tsx       ← Botón de cambio de tema (SSR false)
│   └── NotFound.tsx          ← Página 404
│
└── usuarios/
    ├── UsuariosTable.tsx     ← Tabla paginada con búsqueda
    ├── UsuarioForm.tsx       ← Modal de crear/editar usuario
    └── DeleteUsuarioDialog.tsx ← Diálogo de confirmación de eliminación
```

---

## 2. Componentes de Layout

### 2.1 Header

**Archivo:** `src/components/layout/Header.tsx`

| Propiedad | Descripción |
|---|---|
| Tipo | `'use client'` |
| Props | Ninguna (usa `useUser()` internamente) |
| Función | Header sticky con backdrop-blur |

**Secciones:**

```
┌────────────────────────────────────────────────────┐
│  [CP] Control Pacientes   [Nav]      [🌙] [User▼] |
│  ↑ Logo + nombre          ↑ Links    ↑ Tema  ↑ Info│
└────────────────────────────────────────────────────┘
```

- **Logo:** Círculo azul con "CP", texto "Control Pacientes"
- **Nav:** Componente `<Nav>` con links filtrados por permisos
- **ThemeToggle:** Importado con `dynamic(() => import(), { ssr: false })`
- **User info:** Avatar, nombre + rol, botón logout
- **Mobile:** Menú hamburguesa con `<Nav variant="mobile">`

**Permisos:** En `useEffect`, si autenticado, fetchea `GET /api/control-vista/rol/{rolId}` y filtra los `navLinks` según páginas visibles.

### 2.2 Nav

**Archivo:** `src/components/layout/Nav.tsx`

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `links` | `NavLink[]` | — | Array de links con posible dropdown |
| `isAuthenticated` | `boolean` | — | Si el usuario está logueado |
| `isAdmin` | `boolean` | `false` | Si el usuario es admin |
| `onLinkClick` | `() => void` | — | Callback al hacer clic (mobile) |
| `variant` | `'desktop' \| 'mobile'` | `'desktop'` | Variante de visualización |

**NavLink:**
```typescript
interface NavLink {
  href?: string;
  label: string;
  adminOnly?: boolean;
  children?: NavLink[];    // ← Dropdown
  dropdownId?: string;
}
```

**DropdownMenu:**
- Renderiza un botón que al hacer clic abre un menú desplegable
- Cierra al hacer clic fuera (via `CustomEvent('close-dropdown')`)
- Filtra hijos por `adminOnly`
- Desktop: flecha `ChevronDown`, mobile: `ChevronRight`

**Filtrado de links:**
```typescript
const filteredLinks = links.filter((link) => {
  if (!isAuthenticated && link.href !== '/' && !link.children) return false;
  if (link.adminOnly && !isAdmin) return false;
  return true;
});
```

### 2.3 ThemeToggle

**Archivo:** `src/components/layout/ThemeToggle.tsx`

| Propiedad | Descripción |
|---|---|
| Import | `dynamic(() => import(), { ssr: false })` |
| Hook | `useTheme()` de `@/providers/ThemeProvider` |
| Iconos | `Sun` (si dark) / `Moon` (si light) — de `lucide-react` |
| Acción | `setTheme(isDark ? 'light' : 'dark')` |

Importado dinámicamente para evitar errores de hidratación (SSR false).

### 2.4 Footer

**Archivo:** `src/components/layout/Footer.tsx`

```typescript
<footer>
  <p>© {new Date().getFullYear()} Control Pacientes Pediátricos</p>
  <p>Sistema de gestión de pacientes pediátricos</p>
</footer>
```

Simple, dos líneas centradas.

### 2.5 NotFound

**Archivo:** `src/components/layout/NotFound.tsx`

| Elemento | Descripción |
|---|---|
| Número | "404" en gris enorme (text-8xl) |
| Título | "Página no encontrada" |
| Descripción | "La página que buscas no existe o fue movida" |
| Botón | "Volver al inicio" → enlace azul a `/` |

---

## 3. Componentes de Auth

### 3.1 LoginForm

**Archivo:** `src/components/auth/LoginForm.tsx`

| Propiedad | Descripción |
|---|---|
| Campos | username (input), password (input con toggle show/hide) |
| Submit | `useLogin()` mutation |
| Éxito | Redirige a `/` |
| Error | Muestra mensaje de error del backend |
| Estado | Spinner en botón durante submit |
| Extras | Link a `/register` |

### 3.2 RegisterForm

**Archivo:** `src/components/auth/RegisterForm.tsx`

| Propiedad | Descripción |
|---|---|
| Campos | nombre, apellido, email, username, password (con toggle), phone_number (opcional) |
| Submit | `useRegister()` mutation |
| Éxito | Redirige a `/` |
| Error | Muestra mensaje de error |
| Extras | Link a `/login` |

---

## 4. Componentes de Usuarios (Admin CRUD)

### 4.1 UsuariosTable

**Archivo:** `src/components/usuarios/UsuariosTable.tsx`

| Propiedad | Descripción |
|---|---|
| Props | Ninguna (usa hooks internamente) |
| Hook | `useUsuarios(page, limit)` |
| Búsqueda | Client-side por nombre, apellido, email, username |
| Columnas | Nombre, Email, Usuario, Rol, Estado (activo/inactivo badge), Acciones |
| Paginación | Prev / Next con "Mostrando X de Y usuarios" |
| Acciones | Botón Editar → abre `<UsuarioForm>` modal, Botón Eliminar → abre `<DeleteUsuarioDialog>` |

### 4.2 UsuarioForm

**Archivo:** `src/components/usuarios/UsuarioForm.tsx`

| Propiedad | Descripción |
|---|---|
| Props | `usuario?: Usuario` (undefined = crear, definido = editar) |
| Campos | nombre, apellido, email, username, password (solo obligatorio en crear), phone_number, rol (select), is_active (checkbox), is_verified (checkbox) |
| Hook | `useCreateUsuario()` / `useUpdateUsuario()` |
| UI | Modal overlay con formulario |
| Edit | Password muestra "(dejar vacío para no cambiar)" |

### 4.3 DeleteUsuarioDialog

**Archivo:** `src/components/usuarios/DeleteUsuarioDialog.tsx`

| Propiedad | Descripción |
|---|---|
| Props | `usuario: Usuario`, `open: boolean`, `onClose: () => void` |
| Hook | `useDeleteUsuario()` |
| UI | Diálogo de confirmación con icono `AlertTriangle`, nombre del usuario, botones Cancelar / Eliminar |

---

## 5. Dependencias entre componentes

```
Header
├── Nav
│   └── DropdownMenu (interno)
├── ThemeToggle (dynamic import, SSR false)
└── useUser() hook

Layout
├── Header
├── <main>{children}</main>     ← Páginas
└── Footer

Páginas CRUD (usuarios)
├── UsuariosTable
│   ├── UsuarioForm (modal)
│   └── DeleteUsuarioDialog
└── useUsuarios, useCreateUsuario, etc.

Páginas auth
├── LoginForm  → useLogin()
└── RegisterForm → useRegister()
```

---

## 6. Convenciones de componentes

| Aspecto | Convención |
|---|---|
| Archivos | `PascalCase.tsx` |
| Default export | `export default function Componente()` |
| Client component | `'use client'` al inicio |
| Iconos | `lucide-react` (import individual: `import { User, LogOut } from 'lucide-react'`) |
| Estilos | Tailwind CSS v4 (clases inline) |
| Estados | `loading`, `error`, `empty`, `data` siempre cubiertos |
| Responsive | `hidden md:flex` para desktop, `md:hidden` para mobile |

*Documento generado para el proyecto Control Pacientes Pediátrico.*
