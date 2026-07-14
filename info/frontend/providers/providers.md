# Providers — Sistema de Proveedores

## 1. Jerarquía

```
<html> (suppressHydrationWarning)
  <body> (suppressHydrationWarning)
    <ThemeProvider>          ← Tema (light/dark/system)
      <QueryProvider>        ← TanStack Query (caché de API)
        <AuthProvider>       ← Autenticación (JWT + perfil)
          <Header />
          <main>{children}</main>
          <Footer />
        </AuthProvider>
      </QueryProvider>
    </ThemeProvider>
  </body>
</html>
```

**Orden importa:** `AuthProvider` depende de `QueryProvider` (para `useQueryClient`), y `ThemeProvider` debe estar lo más arriba posible para evitar flash de tema.

---

## 2. ThemeProvider

**Archivo:** `src/providers/ThemeProvider.tsx`

### Props

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `attribute` | `'class' \| 'data-theme'` | `'class'` | Cómo aplica el tema al HTML |
| `defaultTheme` | `'light' \| 'dark' \| 'system'` | `'system'` | Tema por defecto |
| `enableSystem` | `boolean` | `true` | Escucha cambios del sistema |
| `storageKey` | `string` | `'theme'` | Clave en localStorage |

### Valores expuestos

```typescript
interface ThemeContextValue {
  theme: Theme;                    // 'light' | 'dark' | 'system'
  setTheme: (theme: Theme) => void;
  resolvedTheme: 'light' | 'dark'; // Tema real (system → light/dark)
  mounted: boolean;                // false en SSR, true en cliente
}
```

### Cómo funciona

1. **Inicialización:** Lee `localStorage.getItem('theme')` o usa `defaultTheme`
2. **Hydration segura:** Usa `useSyncExternalStore` para determinar si está montado (evita mismatch SSR)
3. **Aplicación del tema:** En `useEffect`, hace `document.documentElement.classList.toggle('dark', isDark)`
4. **Persistencia:** Guarda en `localStorage.setItem(storageKey, theme)`
5. **System theme:** Escucha `window.matchMedia('(prefers-color-scheme: dark)')` y actualiza en tiempo real
6. **`resolvedTheme`:** Se computa durante el render (no en estado) para evitar re-renders extra:
   ```typescript
   const resolvedTheme = theme === 'dark' || (theme === 'system' && getSystemTheme() === 'dark')
     ? 'dark' : 'light';
   ```

### Diferencias con `next-themes`

| Aspecto | Este proyecto | `next-themes` |
|---|---|---|
| SSR | `useSyncExternalStore` | Script injection |
| Dependencia | 0 (implementación propia) | Librería externa |
| Control | Total sobre el comportamiento | Limitado a API pública |
| Hydration | `suppressHydrationWarning` | Script antes de `</body>` |

### Consumo

```typescript
import { useTheme } from '@/providers/ThemeProvider';

function Component() {
  const { theme, setTheme, resolvedTheme, mounted } = useTheme();
  // ...
}
```

---

## 3. QueryProvider

**Archivo:** `src/providers/QueryProvider.tsx`

### Configuración

```typescript
new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,    // 5 minutos
      retry: 1,                      // 1 reintento
      refetchOnWindowFocus: false,   // No recargar al enfocar ventana
    },
  },
});
```

| Opción | Valor | Efecto |
|---|---|---|
| `staleTime` | `5 * 60 * 1000` (5 min) | Los datos no se refetchan automáticamente dentro de 5 min |
| `retry` | `1` | Si falla, reintenta 1 vez antes de mostrar error |
| `refetchOnWindowFocus` | `false` | No refetch al cambiar de pestaña o enfocar ventana |

### Devtools

Incluye `<ReactQueryDevtools initialIsOpen={false} />` para depuración en desarrollo. Se accede con el atajo de teclado de TanStack Query Devtools.

### Singleton

```typescript
const [queryClient] = useState(() => new QueryClient({ ... }));
```

Usa `useState` lazy initialization para crear el `QueryClient` una sola vez (no se recrea en re-renders).

---

## 4. AuthProvider

**Archivo:** `src/providers/AuthProvider.tsx`

### Valores expuestos

```typescript
interface AuthContextValue {
  user: User | null;                  // Datos completos del usuario autenticado
  token: string | null;               // JWT token
  isAuthenticated: boolean;           // !!user
  isLoading: boolean;                 // true mientras se verifica token al montar
  login: (token: string, user: User) => void;
  logout: () => void;
}
```

### Flujo de inicialización (mount)

```
1. useEffect al montar
   ├── localStorage.getItem('token') → ¿Existe?
   │     ├── No → setIsLoading(false)
   │     └── Sí → setToken(stored)
   │              GET /api/auth/profile → { id, username, email }
   │              GET /api/usuarios/{id} → Full user con rol
   │                ├── Éxito → setUser(fullUser)
   │                └── Error → removeItem('token'), setUser(null)
   │              .finally → setIsLoading(false)
```

### Flujo de login

```
1. Componente llama a useLogin() mutation
2. Mutation hace POST /api/auth/login
3. onSuccess: login(res.access_token, res.user)
4. AuthProvider.login():
   ├── localStorage.setItem('token', newToken)
   ├── setToken(newToken)
   ├── GET /api/usuarios/{newUser.id} (intenta obtener user completo)
   │     ├── Éxito → setUser(fullUser)
   │     └── Error → setUser(newUser) (fallback con datos del login)
```

### Flujo de logout

```
1. Componente llama logout()
2. AuthProvider.logout():
   ├── localStorage.removeItem('token')
   ├── setToken(null)
   ├── setUser(null)
   ├── setIsLoading(false)
   ├── queryClient.clear()  ← Limpia toda la caché de TanStack Query
   └── router.push('/login')
```

### ¿Por qué dos llamadas API en login?

Se necesita:
1. `GET /api/auth/profile` → datos básicos del token (id, username, email, id_rol)
2. `GET /api/usuarios/{id}` → datos completos del usuario (nombre, apellido, rol con `rol_user`)

Esto es porque el JWT solo contiene datos mínimos (`sub`, `username`, `email`, `id_rol`) y se necesita el objeto `rol` completo para mostrar el nombre del rol y verificar `rol_user === 'Administrador'`.

### isAuthenticated

```typescript
isAuthenticated: !!user
```

Se deriva del estado `user` — si hay usuario, está autenticado.

### Manejo de token expirado

Cuando `GET /api/auth/profile` falla (token expirado/inválido):
- Limpia `localStorage`
- Resetea estados
- El usuario es redirigido al login porque `isAuthenticated` pasa a `false`
- Los componentes con auth guard detectan el cambio y redirigen

---

## 5. Dependencias entre providers

```
ThemeProvider
  └── No depende de ningún otro

QueryProvider
  └── No depende de ThemeProvider ni AuthProvider

AuthProvider
  ├── Depende de useRouter() de next/navigation
  └── Depende de useQueryClient() de @tanstack/react-query
      └── Por eso AuthProvider va DENTRO de QueryProvider
```

*Documento generado para el proyecto Control Pacientes Pediátrico.*
