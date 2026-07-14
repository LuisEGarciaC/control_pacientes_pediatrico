# API — Capa de Comunicación

## 1. Arquitectura

```
Página / Componente
    │
    ├── apiFetch<T>(path, options)    ← Llamada directa (páginas simples)
    │
    └── useQuery / useMutation        ← Hooks TanStack Query (páginas CRUD)
            │
            └── apiFetch<T>()         ← Internamente usa apiFetch
                    │
                    └── fetch() → NestJS API (localhost:3000/api/...)
```

---

## 2. `apiFetch<T>` — Cliente HTTP genérico

**Archivo:** `src/lib/api.ts`

```typescript
export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    let data: unknown;
    try { data = await res.json(); } catch { data = null; }
    const message = (data as { message?: string })?.message ?? `Error ${res.status}`;
    throw new ApiError(message, res.status, data);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}
```

### Características

| Característica | Descripción |
|---|---|
| **Genérico** | `apiFetch<T>(path)` → `Promise<T>` — tipado completo |
| **JWT automático** | Lee token de localStorage, agrega `Authorization: Bearer` |
| **Errores tipados** | Lanza `ApiError` con `status`, `message`, `data` |
| **Content-Type** | Siempre `application/json` (overrideable en `options.headers`) |
| **204 No Content** | Retorna `undefined` como `T` |
| **SSR safe** | `getToken()` retorna `null` fuera del navegador |

### ApiError

```typescript
export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}
```

- Contiene el código HTTP (`status`) y el body de error original (`data`)
- Se usa en los hooks de TanStack Query como tipo de error: `useMutation<T, ApiError, Input>`

### URL base

```typescript
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
```

Se toma de `NEXT_PUBLIC_API_URL` (variable de entorno pública). Por defecto `http://localhost:3000`.

### Rewrites de Next.js

Además, `next.config.ts` define un rewrite:
```typescript
async rewrites() {
  return [
    {
      source: "/api/:path*",
      destination: `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/:path*",
    },
  ];
}
```

Esto permite que peticiones a `/api/...` desde el servidor Next.js se reenvíen al backend NestJS. En el cliente, `apiFetch` usa la URL completa directamente.

---

## 3. Patrones de llamada

### 3.1 Fetch directo en páginas simples

Usado en páginas que no necesitan caché, refetch automático o invalidación:

```typescript
// Página de pacientes (lista simple)
const [pacientes, setPacientes] = useState<Paciente[]>([]);

const fetchPacientes = useCallback(async () => {
  const data = await apiFetch<Paciente[]>('/api/datos-paciente');
  setPacientes(data);
}, []);

useEffect(() => {
  // eslint-disable-next-line react-hooks/set-state-in-effect
  fetchPacientes();
}, [fetchPacientes]);
```

**Ventaja:** Simple, sin dependencias externas.
**Desventaja:** Sin caché, sin refetch automático, sin estado de carga/error automático.

### 3.2 TanStack Query en páginas CRUD

Usado en páginas con operaciones de escritura que deben invalidar datos:

```typescript
// Hook personalizado
export function useUsuarios(page = 1, limit = 10) {
  return useQuery<PaginatedUsuarios, ApiError>({
    queryKey: ['usuarios', page, limit],
    queryFn: () => apiFetch<PaginatedUsuarios>(`/api/usuarios?page=${page}&limit=${limit}`),
  });
}

export function useCreateUsuario() {
  const qc = useQueryClient();
  return useMutation<Usuario, ApiError, CreateUsuarioInput>({
    mutationFn: (data) =>
      apiFetch<Usuario>('/api/usuarios', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['usuarios'] }),
  });
}
```

**Ventaja:** Caché automática (5 min staleTime), refetch manual, invalidación precisa.

---

## 4. Hooks TanStack Query existentes

| Hook | Método | Endpoint | Query Key |
|---|---|---|---|
| `useUsuarios(page, limit)` | `GET` | `/api/usuarios?page=&limit=` | `['usuarios', page, limit]` |
| `useUsuario(id)` | `GET` | `/api/usuarios/{id}` | `['usuarios', id]` |
| `useCreateUsuario()` | `POST` | `/api/usuarios` | invalida `['usuarios']` |
| `useUpdateUsuario()` | `PATCH` | `/api/usuarios/{id}` | invalida `['usuarios']` |
| `useDeleteUsuario()` | `DELETE` | `/api/usuarios/{id}` | invalida `['usuarios']` |
| `useLogin()` | `POST` | `/api/auth/login` | llama `AuthProvider.login()` |
| `useRegister()` | `POST` | `/api/auth/register` | llama `AuthProvider.login()` |

---

## 5. Patrón de invalidación

```typescript
const KEY = ['usuarios'] as const;

// Después de crear/actualizar/eliminar:
onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
```

Usar `as const` en la KEY asegura tipado consistente. Al invalidar por `['usuarios']`, todas las queries que comiencen con esa key se refrescan (incluyendo `['usuarios', page, limit]` y `['usuarios', id]`).

---

## 6. Configuración global de TanStack Query

```typescript
new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,   // 5 min antes de refetch
      retry: 1,                     // 1 reintento en fallo
      refetchOnWindowFocus: false,  // No refetch al enfocar
    },
  },
});
```

---

## 7. Respuestas y errores comunes

### Éxito

```typescript
const pacientes = await apiFetch<Paciente[]>('/api/datos-paciente');
// pacientes → Paciente[]
```

### Error

```typescript
try {
  await apiFetch('/api/usuarios', { method: 'POST', body: JSON.stringify(data) });
} catch (err) {
  if (err instanceof ApiError) {
    console.log(err.status);    // 400, 401, 403, 409, etc.
    console.log(err.message);   // Mensaje del backend
    console.log(err.data);      // Body completo del error
  }
}
```

### Códigos HTTP manejados

| Código | Causa | Manejo |
|---|---|---|
| 200 | Éxito | Retorna JSON tipado |
| 201 | Creado | Retorna JSON (mismo que 200) |
| 204 | Sin contenido | `undefined as T` (DELETE) |
| 400 | Validación | Muestra `err.message` |
| 401 | No autenticado | AuthProvider limpia token, redirige |
| 403 | Sin permisos | Muestra "Acceso denegado" |
| 409 | Conflicto (duplicado) | Muestra mensaje del backend |

---

## 8. Resumen del flujo de datos

```
Componente
  │
  ├── useEffect + apiFetch (simple)
  │     └── fetch → API → setState → render
  │
  └── useQuery (CRUD)
        └── TanStack Query → apiFetch → caché → render
              │
              └── useMutation
                    └── apiFetch → invalidateQueries → refetch
```

*Documento generado para el proyecto Control Pacientes Pediátrico.*
