# TanStack Query v5 — Gestión de Estado del Servidor

## 1. ¿Qué es TanStack Query?

TanStack Query (anteriormente React Query) es una librería para gestionar **estado del servidor** (fetcheo, caché, sincronización, actualizaciones). Reemplaza el `useEffect` + `useState` manual para llamadas API.

---

## 2. Stack

| Librería | Versión | Propósito |
|---|---|---|
| `@tanstack/react-query` | ^5.101.2 | Hooks `useQuery`, `useMutation`, `QueryClient` |
| `@tanstack/react-query-devtools` | ^5.101.2 | Herramientas de depuración en desarrollo |

---

## 3. Configuración global

**Archivo:** `src/providers/QueryProvider.tsx`

```typescript
export default function QueryProvider({ children }: Props) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000,   // 5 minutos
            retry: 1,                     // 1 reintento
            refetchOnWindowFocus: false,  // No refetch al enfocar
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
```

### Opciones por defecto

| Opción | Valor | Efecto |
|---|---|---|
| `staleTime` | `300000` (5 min) | Los datos se consideran frescos por 5 minutos. No se refetchenan automáticamente durante ese período. |
| `retry` | `1` | Si una query falla, reintenta 1 vez antes de mostrar error. |
| `refetchOnWindowFocus` | `false` | No refetch al cambiar de pestaña o enfocar la ventana. |

### Devtools

`<ReactQueryDevtools initialIsOpen={false} />` provee una interfaz para inspeccionar el estado de todas las queries, invalidarlas manualmente, y ver detalles de caché. Se accede mediante el atajo de teclado de TanStack Query Devtools.

---

## 4. Hooks existentes

### 4.1 Auth hooks (`src/hooks/useAuth.ts`)

```typescript
export function useLogin() {
  const { login } = useUser();
  return useMutation<LoginResponse, ApiError, LoginInput>({
    mutationFn: (data) => apiFetch<LoginResponse>('/api/auth/login', {
      method: 'POST', body: JSON.stringify(data),
    }),
    onSuccess: (res) => { login(res.access_token, res.user); },
  });
}

export function useRegister() {
  const { login } = useUser();
  return useMutation<LoginResponse, ApiError, RegisterInput>({
    mutationFn: (data) => apiFetch<LoginResponse>('/api/auth/register', {
      method: 'POST', body: JSON.stringify(data),
    }),
    onSuccess: (res) => { login(res.access_token, res.user); },
  });
}
```

| Hook | Tipo | Endpoint | Side effect |
|---|---|---|---|
| `useLogin()` | `useMutation<LoginResponse, ApiError, LoginInput>` | `POST /auth/login` | Llama `AuthProvider.login()` |
| `useRegister()` | `useMutation<LoginResponse, ApiError, RegisterInput>` | `POST /auth/register` | Llama `AuthProvider.login()` |

### 4.2 Usuarios CRUD hooks (`src/hooks/useUsuarios.ts`)

```typescript
const KEY = ['usuarios'] as const;

export function useUsuarios(page = 1, limit = 10) {
  return useQuery<PaginatedUsuarios, ApiError>({
    queryKey: [...KEY, page, limit],
    queryFn: () => apiFetch<PaginatedUsuarios>(`/api/usuarios?page=${page}&limit=${limit}`),
  });
}

export function useUsuario(id: string) {
  return useQuery<Usuario, ApiError>({
    queryKey: [...KEY, id],
    queryFn: () => apiFetch<Usuario>(`/api/usuarios/${id}`),
    enabled: !!id,   // ← No ejecuta si id es vacío
  });
}

export function useCreateUsuario() {
  const qc = useQueryClient();
  return useMutation<Usuario, ApiError, CreateUsuarioInput>({
    mutationFn: (data) => apiFetch<Usuario>('/api/usuarios', {
      method: 'POST', body: JSON.stringify(data),
    }),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateUsuario() {
  const qc = useQueryClient();
  return useMutation<Usuario, ApiError, { id: string; data: UpdateUsuarioInput }>({
    mutationFn: ({ id, data }) => apiFetch<Usuario>(`/api/usuarios/${id}`, {
      method: 'PATCH', body: JSON.stringify(data),
    }),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteUsuario() {
  const qc = useQueryClient();
  return useMutation<void, ApiError, string>({
    mutationFn: (id) => apiFetch<void>(`/api/usuarios/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
```

| Hook | Tipo | Endpoint | Query key |
|---|---|---|---|
| `useUsuarios(page, limit)` | `useQuery<PaginatedUsuarios, ApiError>` | `GET /api/usuarios?page=&limit=` | `['usuarios', page, limit]` |
| `useUsuario(id)` | `useQuery<Usuario, ApiError>` | `GET /api/usuarios/{id}` | `['usuarios', id]` |
| `useCreateUsuario()` | `useMutation<Usuario, ApiError, CreateUsuarioInput>` | `POST /api/usuarios` | invalida `['usuarios']` |
| `useUpdateUsuario()` | `useMutation<Usuario, ApiError, {id, data}>` | `PATCH /api/usuarios/{id}` | invalida `['usuarios']` |
| `useDeleteUsuario()` | `useMutation<void, ApiError, string>` | `DELETE /api/usuarios/{id}` | invalida `['usuarios']` |

---

## 5. Patrones de uso

### 5.1 Query (lectura)

```typescript
function UsuariosList() {
  const { data, isLoading, error } = useUsuarios(page, limit);

  if (isLoading) return <Spinner />;
  if (error) return <Error mensaje={error.message} />;
  if (!data?.data.length) return <Empty />;

  return <Tabla usuarios={data.data} pagination={data} />;
}
```

### 5.2 Mutation (escritura) + invalidación

```typescript
function CrearUsuarioForm() {
  const createUsuario = useCreateUsuario();
  const [error, setError] = useState('');

  const handleSubmit = async (data: CreateUsuarioInput) => {
    try {
      await createUsuario.mutateAsync(data);
      // onSuccess ya invalidó la lista
      onClose(); // cerrar modal
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      }
    }
  };

  return (
    <form onSubmit={...}>
      {error && <ErrorBanner message={error} />}
      <button disabled={createUsuario.isPending}>
        {createUsuario.isPending ? 'Guardando...' : 'Crear'}
      </button>
    </form>
  );
}
```

### 5.3 Patrón KEY con `as const`

```typescript
const KEY = ['usuarios'] as const;
```

- Usar `as const` asegura que la key sea una tupla literal (`readonly ['usuarios']`)
- `[...KEY, page, limit]` extiende la key para queries parametrizadas
- `qc.invalidateQueries({ queryKey: KEY })` invalida **todas** las queries que comiencen con `['usuarios']`

---

## 6. Flujo de invalidación

```
useCreateUsuario()
  → POST /api/usuarios (éxito)
  → qc.invalidateQueries({ queryKey: ['usuarios'] })
    → Todas las queries con key ['usuarios', ...] se marcan como stale
      → useUsuarios(page, limit) se refetchea (si está montada)
      → useUsuario(id) se refetchea (si está montada)
```

---

## 7. `enabled` — Queries condicionales

```typescript
export function useUsuario(id: string) {
  return useQuery<Usuario, ApiError>({
    queryKey: [...KEY, id],
    queryFn: () => apiFetch<Usuario>(`/api/usuarios/${id}`),
    enabled: !!id,   // ← Solo ejecuta si id tiene valor
  });
}
```

`enabled: !!id` previene que la query se ejecute con `id` vacío/undefined.

---

## 8. ¿Por qué TanStack Query y no solo fetch + useState?

| Aspecto | `useEffect` + `useState` | TanStack Query |
|---|---|---|
| Caché | Manual | Automática (5 min staleTime) |
| Refetch | Manual | Automático o manual |
| Loading state | Manual | `isLoading` incluido |
| Error state | Manual | `error` incluido |
| Reintentos | Manual | `retry: 1` automático |
| Invalidación | Recargar página | `invalidateQueries()` |
| Devtools | — | `ReactQueryDevtools` |
| Race conditions | Propensas | Manejadas internamente |

---

## 9. Comparación: fetch directo vs TanStack Query

### Fetch directo (usado en páginas simples)

```typescript
const [data, setData] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState('');

useEffect(() => {
  fetchData().then(setData).catch(setError).finally(() => setLoading(false));
}, []);
```

### TanStack Query (usado en páginas CRUD)

```typescript
const { data, isLoading, error } = useQuery({
  queryKey: ['key'],
  queryFn: () => apiFetch('/path'),
});
```

**Cuándo usar fetch directo:** Páginas de solo lectura sin operaciones de escritura (ej: dashboard, reportes charts).
**Cuándo usar TanStack Query:** Páginas con CRUD que necesitan invalidación de datos (ej: usuarios, roles, vacunas).

---

## 10. Buenas prácticas en el proyecto

| Práctica | Aplicación |
|---|---|
| Keys consistentes | Usar `as const` para `KEY` |
| Invalidación específica | Invalidar solo la key raíz, no toda la caché |
| Error tipado | `useMutation<T, ApiError, Input>` |
| Mutations sin estado global | `onSuccess` maneja invalidación, no setea estado local |
| No mezclar patrones | Cada entidad se maneja con un solo enfoque (fetch directo o TanStack Query) |
| Evitar `queryClient.clear()` | Solo se usa en logout (por seguridad) |

*Documento generado para el proyecto Control Pacientes Pediátrico.*
