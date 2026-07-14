# CORS — Cross-Origin Resource Sharing

## 1. ¿Qué es CORS?

CORS (Cross-Origin Resource Sharing) es un mecanismo de seguridad del navegador que **restringe peticiones HTTP** desde un origen (dominio, protocolo, puerto) diferente al del servidor.

En este proyecto, el frontend (Next.js en `localhost:4200`) necesita hacer peticiones al backend (NestJS en `localhost:3000`). Sin CORS, el navegador bloquearía estas peticiones por ser de distinto origen.

---

## 2. Stack

| Capa | Tecnología | Origen |
|---|---|---|
| Frontend | Next.js | `http://localhost:4200` |
| Backend | NestJS | `http://localhost:3000` |

El frontend llama al backend mediante `fetch()` a `http://localhost:3000/api/...`. Sin CORS, el navegador rechazaría la respuesta.

---

## 3. Configuración en `main.ts`

**Archivo:** `backend/src/main.ts` (líneas 10-14)

```typescript
app.enableCors({
  origin: process.env.FRONT_URL || 'http://localhost:4200',
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  credentials: true,
});
```

### Propiedades

| Propiedad | Valor | Descripción |
|---|---|---|
| `origin` | `FRONT_URL` de `.env` | Único origen permitido (`http://localhost:4200`) |
| `methods` | `GET,HEAD,PUT,PATCH,POST,DELETE` | Métodos HTTP permitidos |
| `credentials` | `true` | Permite enviar cookies/headers de autenticación |

---

## 4. Variable de entorno

**Archivo:** `backend/.env`

```env
FRONT_URL=http://localhost:4200
```

Si se despliega en producción con dominios reales, cambiar esta variable:

```env
FRONT_URL=https://mipaciente.com
```

Si no se define, usa `http://localhost:4200` como fallback.

---

## 5. ¿Por qué `credentials: true`?

El flag `credentials: true` permite que el navegador incluya el header `Authorization: Bearer <token>` en las peticiones cross-origin.

Sin esto, el frontend **no podría enviar el JWT** al backend, y todas las peticiones autenticadas fallarían con `401 Unauthorized`.

### Efecto en el frontend

```typescript
// api.ts — sin credentials: true, este header sería bloqueado
headers['Authorization'] = `Bearer ${token}`;
```

---

## 6. Flujo de una petición con CORS

```
Navegador (origin: localhost:4200)
  │
  ├── 1. OPTIONS /api/pacientes (preflight)
  │     Headers:
  │       Origin: http://localhost:4200
  │       Access-Control-Request-Method: GET
  │
  ▼
Backend (localhost:3000)
  │
  ├── 2. Respuesta preflight
  │     Headers:
  │       Access-Control-Allow-Origin: http://localhost:4200
  │       Access-Control-Allow-Methods: GET,HEAD,PUT,PATCH,POST,DELETE
  │       Access-Control-Allow-Credentials: true
  │
  ▼
Navegador verifica headers → permitido
  │
  ├── 3. GET /api/pacientes (real)
  │     Headers:
  │       Origin: http://localhost:4200
  │       Authorization: Bearer <token>
  │
  ▼
Backend responde con datos
  │
  └── 4. Respuesta con Access-Control-Allow-Origin: http://localhost:4200
```

### ¿Qué es el preflight?

Cuando una petición cross-origin usa headers no estándar (como `Authorization`) o métodos distintos a `GET/POST`, el navegador envía primero una petición **OPTIONS** (preflight) para verificar que el servidor permite la operación.

El backend debe responder con los headers CORS adecuados para que el navegador proceda con la petición real. `app.enableCors()` maneja esto automáticamente.

---

## 7. Headers CORS generados

| Header | Valor |
|---|---|
| `Access-Control-Allow-Origin` | `http://localhost:4200` |
| `Access-Control-Allow-Methods` | `GET,HEAD,PUT,PATCH,POST,DELETE` |
| `Access-Control-Allow-Credentials` | `true` |
| `Access-Control-Allow-Headers` | (default de NestJS: `Content-Type`, `Authorization`, etc.) |

---

## 8. ¿Qué pasa si no se configura CORS?

Sin `app.enableCors()`, el frontend recibe este error en la consola del navegador:

```
Access to fetch at 'http://localhost:3000/api/pacientes' from origin
'http://localhost:4200' has been blocked by CORS policy:
No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

Todas las peticiones del frontend fallarían. El backend sí procesa la petición, pero el navegador descarta la respuesta.

---

## 9. Seguridad

| Práctica | Este proyecto |
|---|---|
| Origen específico (no `*`) | ✅ `origin: FRONT_URL` |
| Solo métodos necesarios | ✅ `methods: GET,HEAD,PUT,PATCH,POST,DELETE` |
| Credenciales controladas | ✅ `credentials: true` (necesario para JWT) |
| No origen genérico | ✅ Usa variable de entorno, no `*` |

En producción, **nunca** usar `origin: '*'` con `credentials: true` — el navegador lo rechaza y es inseguro.

---

## 10. Configuración para producción

```env
# Desarrollo
FRONT_URL=http://localhost:4200

# Producción
FRONT_URL=https://app.mipaciente.com
```

Si hay múltiples orígenes permitidos, se puede pasar un array:

```typescript
app.enableCors({
  origin: ['https://app.mipaciente.com', 'https://admin.mipaciente.com'],
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  credentials: true,
});
```

---

## 11. Comandos útiles

```bash
# Verificar headers CORS (Windows)
curl -X OPTIONS http://localhost:3000/api/pacientes -H "Origin: http://localhost:4200" -H "Access-Control-Request-Method: GET" -I

# Ver respuesta esperada:
# access-control-allow-origin: http://localhost:4200
# access-control-allow-methods: GET,HEAD,PUT,PATCH,POST,DELETE
# access-control-allow-credentials: true
```

*Documento generado para el proyecto Control Pacientes Pediátrico.*
