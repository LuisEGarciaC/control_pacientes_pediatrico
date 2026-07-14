# Autenticación — Frontend

## 1. Flujo completo

```
                  ┌──────────────────┐
                  │   Next.js App    │
                  └────────┬─────────┘
                           │
            ┌──────────────┴──────────────┐
            │        1. Login             │
            │  POST /api/auth/login       │
            │  { username, password }      │
            └──────────────┬──────────────┘
                           │
                           ▼
                  ┌──────────────────┐
                  │    NestJS API    │
                  │  Valida y firma  │
                  └────────┬─────────┘
                           │
            ┌──────────────┴──────────────┐
            │  { access_token, user }      │
            └──────────────┬──────────────┘
                           │
                           ▼
                  ┌──────────────────┐
                  │   AuthProvider   │
                  │  login(token,    │
                  │   user)          │
                  │                  │
                  │  localStorage    │
                  │  .setItem(       │
                  │   'token', tok)  │
                  │                  │
                  │  FETCH /api/     │
                  │  usuarios/{id}   │
                  │  → user completo │
                  └────────┬─────────┘
                           │
                           ▼
                  ┌──────────────────┐
                  │  Siguientes req. │
                  │  apiFetch()      │
                  │  agrega header:  │
                  │  Authorization:  │
                  │  Bearer <token>  │
                  └──────────────────┘
```

---

## 2. Login (`useLogin`)

**Archivo:** `src/hooks/useAuth.ts`

```typescript
export function useLogin() {
  const { login } = useUser();

  return useMutation<LoginResponse, ApiError, LoginInput>({
    mutationFn: (data) =>
      apiFetch<LoginResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: (res) => {
      login(res.access_token, res.user);
    },
  });
}
```

- Tipo: `useMutation<LoginResponse, ApiError, LoginInput>`
- Llama a `AuthProvider.login()` en `onSuccess`

## 3. Register (`useRegister`)

**Archivo:** `src/hooks/useAuth.ts`

```typescript
export function useRegister() {
  const { login } = useUser();

  return useMutation<LoginResponse, ApiError, RegisterInput>({
    mutationFn: (data) =>
      apiFetch<LoginResponse>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: (res) => {
      login(res.access_token, res.user);
    },
  });
}
```

- Mismo patrón que login: llama a `AuthProvider.login()` en `onSuccess`

---

## 4. Logout

```typescript
const logout = useCallback(() => {
  localStorage.removeItem('token');
  setToken(null);
  setUser(null);
  setIsLoading(false);
  queryClient.clear();   // ← Limpia toda la caché de TanStack Query
  router.push('/login');
}, [queryClient, router]);
```

- Elimina el token de localStorage
- Limpia el estado de auth
- **Limpia la caché** de todas las queries (evita que datos sensibles persistan)
- Redirige a `/login`

---

## 5. Auth Guards en páginas

Cada página protegida sigue este patrón:

```typescript
export default function ProtectedPage() {
  const { isAuthenticated, isLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) return <Spinner />;
  if (!isAuthenticated) return null;
  
  return <Contenido />;
}
```

El patrón es:
1. Leer `isAuthenticated`, `isLoading` del hook `useUser()`
2. En `useEffect`: si terminó de cargar y no está autenticado → redirigir a `/login`
3. Si está cargando → mostrar spinner
4. Si no está autenticado (después de carga) → retornar `null` (la redirección está en curso)
5. Renderizar contenido

---

## 6. Admin Guards

Páginas administrativas (usuarios, roles, backups, etc.) verifican el rol:

```typescript
const isAdmin = user?.rol?.rol_user === "Administrador";

// Opción 1: Mostrar "Acceso denegado"
if (!isAdmin) {
  return <div>Acceso denegado. Solo administradores.</div>;
}

// Opción 2: Ocultar secciones enteras
{isAdmin && (
  <AdminSection />
)}
```

---

## 7. Inyección del JWT en peticiones

**Archivo:** `src/lib/api.ts`

```typescript
function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

// En cada petición:
if (token) {
  headers['Authorization'] = `Bearer ${token}`;
}
```

- Lee de `localStorage('token')`
- Adjunta en cada petición como header `Authorization: Bearer <token>`
- SSR safe: fuera del navegador retorna `null`

---

## 8. Persistencia del token

| Acción | localStorage |
|---|---|
| Login | `setItem('token', access_token)` |
| Load app | `getItem('token')` |
| Logout | `removeItem('token')` |
| Token inválido | `removeItem('token')` |

### Sin cookie

El proyecto deliberadamente no usa cookies para el token:
- **JWT en localStorage** — vulnerable a XSS si lo hubiera
- **No httpOnly** — JavaScript tiene acceso
- **Decisión de diseño:** simplicidad sobre seguridad avanzada

---

## 9. Manejo de errores de autenticación

| Situación | Comportamiento |
|---|---|
| Token expirado | `GET /api/auth/profile` falla → limpia token → `isAuthenticated = false` → redirección a `/login` |
| Token inválido | Misma respuesta que expirado |
| Cuenta bloqueada | Backend retorna 401 con mensaje → se muestra en `LoginForm` |
| No autenticado | Redirección a `/login` desde cualquier página protegida |

---

## 10. Tipos

**Archivo:** `src/types/auth.ts`

```typescript
export interface User {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  username: string;
  rol: { id_rol: number; rol_user: string } | null;
}

export interface LoginResponse {
  access_token: string;
  user: User;
}

export interface LoginInput {
  username: string;
  password: string;
}

export interface RegisterInput {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  username: string;
  phone_number?: string;
}
```

---

## 11. Protección basada en permisos de página

Además del auth guard y admin guard, el `Header` aplica un **filtro por permisos**:

```typescript
// Header.tsx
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

Los links de navegación se filtran según las páginas visibles para el rol del usuario. Si `visiblePages` está vacío (seed no ejecutado), se muestran todos los links.

---

## 12. Diagrama de componentes de auth

```
src/hooks/
├── useUser.ts        ← use(AuthContext) — hook principal
├── useAuth.ts        ← useLogin(), useRegister() — mutations

src/providers/
├── AuthProvider.tsx  ← Context provider con toda la lógica

src/components/auth/
├── LoginForm.tsx     ← Formulario de login
├── RegisterForm.tsx  ← Formulario de registro

src/lib/
├── api.ts           ← apiFetch() con inyección de JWT

src/types/
├── auth.ts          ← User, LoginResponse, LoginInput, RegisterInput
```

*Documento generado para el proyecto Control Pacientes Pediátrico.*
