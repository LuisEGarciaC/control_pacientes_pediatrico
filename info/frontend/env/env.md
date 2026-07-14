# Variables de Entorno — Frontend

## 1. Archivo

**Ubicación:** `frontend-nextjs/.env`

```env
PORT=4200
NEXT_PUBLIC_API_URL=http://localhost:3000
```

---

## 2. Variables

| Variable | Valor actual | Default en código | Se usa en |
|---|---|---|---|
| `PORT` | `4200` | — | Scripts `dev` y `start` en `package.json` |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3000` | `http://localhost:3000` | `api.ts`, `next.config.ts` |

---

## 3. `NEXT_PUBLIC_API_URL`

Esta variable tiene el prefijo `NEXT_PUBLIC_` porque debe estar disponible tanto en **cliente** como en **servidor**.

### Uso en `api.ts`

```typescript
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
// ...
const res = await fetch(`${API_URL}${path}`, { ... });
```

Todas las peticiones de `apiFetch` apuntan a esta URL + path.

### Uso en `next.config.ts` (rewrites)

```typescript
async rewrites() {
  return [
    {
      source: "/api/:path*",
      destination: `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}/api/:path*`,
    },
  ];
}
```

Los rewrites de Next.js redirigen peticiones del servidor a la API. Esto es útil para SSR y generación estática.

### ¿Por qué rewrites?

En desarrollo, el frontend (puerto 4200) y backend (puerto 3000) están en diferentes orígenes. Los **rewrites** de Next.js evitan CORS en llamadas del servidor. En el cliente, `apiFetch` usa la URL completa directamente.

---

## 4. `PORT`

Se usa en los scripts de `package.json`:

```json
{
  "scripts": {
    "dev": "next dev --port 4200",
    "start": "next start --port 4200"
  }
}
```

Define el puerto en que corre el servidor de desarrollo y producción de Next.js.

---

## 5. Variables de entorno por contexto

| Contexto | URL base | Backend |
|---|---|---|
| Desarrollo | `http://localhost:4200` | `http://localhost:3000` |
| Producción | `https://app.mipaciente.com` | `https://api.mipaciente.com` |

Para producción, cambiar:

```env
PORT=4200
NEXT_PUBLIC_API_URL=https://api.mipaciente.com
```

---

## 6. Cómo agregar una nueva variable

1. **Agregar al `.env`:**
   ```env
   NEXT_PUBLIC_MI_VAR=valor
   ```
2. **Usar en código:**
   ```typescript
   const miVar = process.env.NEXT_PUBLIC_MI_VAR || 'default';
   ```

> **Importante:** Solo las variables con prefijo `NEXT_PUBLIC_` son accesibles desde el navegador. Sin ese prefijo, solo están disponibles en server components y `getServerSideProps`.

---

## 7. Variables requeridas vs opcionales

| Variable | Requerida | Default |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | ❌ No | `http://localhost:3000` |
| `PORT` | ❌ No | `4200` (definido en script) |

---

## 8. `.env.example` recomendado

```env
# Puerto del servidor Next.js
PORT=4200

# URL base de la API NestJS
NEXT_PUBLIC_API_URL=http://localhost:3000
```

*Documento generado para el proyecto Control Pacientes Pediátrico.*
