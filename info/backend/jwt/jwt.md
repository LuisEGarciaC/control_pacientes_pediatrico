# JWT — Autenticación y Autorización

## 1. ¿Qué es JWT?

**JWT** (JSON Web Token) es un estándar abierto (RFC 7519) para transmitir información entre partes como un objeto JSON firmado digitalmente. En este proyecto se usa como **token de acceso** para autenticar las peticiones del frontend hacia la API.

### Estructura de un JWT

```
header.payload.signature
```

| Parte | Descripción |
|---|---|
| **Header** | Algoritmo de firma (HS256) y tipo de token |
| **Payload** | Datos del usuario: `sub` (id), `username`, `email`, `id_rol`, `iat`, `exp` |
| **Signature** | Firma HMAC-SHA256 usando `JWT_SECRET` |

---

## 2. Stack de autenticación

| Librería | Propósito |
|---|---|
| `@nestjs/jwt` | Creación y verificación de tokens JWT |
| `@nestjs/passport` | Integración de Passport con NestJS |
| `passport-jwt` | Estrategia Passport para extraer y validar JWT desde headers |
| `passport-local` | Estrategia Passport para validar usuario/contraseña (login) |
| `bcryptjs` | Hash y comparación de contraseñas |

---

## 3. Flujo de autenticación completo

```
┌─────────┐     POST /api/auth/login     ┌──────────────┐
│         │  ─────────────────────────►   │              │
│  Next.js │   { username, password }      │  NestJS API  │
│  (cliente)│                             │              │
│         │  ◄─────────────────────────   │              │
└─────────┘     { access_token, user }    └──────────────┘
     │                                          │
     │  Guarda token en localStorage             │
     ▼                                          │
  Siguientes requests                            │
  con header:                                    │
  Authorization: Bearer <token> ────────────────►│
     │                                          │
     │                                   JwtStrategy
     │                                   valida token
     │                                   + extrae payload
     │                                          │
     │                                   ┌──────┴──────┐
     │                                   │  Controller  │
     │                                   │  recibe req  │
     │                                   │ .user        │
     │                                   └─────────────┘
```

---

## 4. Módulo `AuthModule`

**Archivo:** `auth.module.ts`

```typescript
JwtModule.registerAsync({
  imports: [ConfigModule],
  inject: [ConfigService],
  global: true,  // ← disponible en toda la app sin reimportar
  useFactory: (configService: ConfigService) => ({
    secret: configService.get<string>('JWT_SECRET'),
    signOptions: {
      expiresIn: configService.get<string>('JWT_EXPIRATION', '24h'),
    },
  }),
}),
```

| Propiedad | Valor | Origen |
|---|---|---|
| `secret` | `JWT_SECRET` | Variable en `.env` |
| `expiresIn` | `JWT_EXPIRATION` (default: `24h`) | Variable en `.env` |
| `global` | `true` | Accesible en todos los módulos |

El módulo también importa `PassportModule` y declara `LocalStrategy` + `JwtStrategy`.

---

## 5. Estrategias Passport

### 5.1 LocalStrategy (login)

**Archivo:** `strategies/local.strategy.ts`

```typescript
@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly authService: AuthService) {
    super({ usernameField: 'username' });
  }

  async validate(username: string, password: string): Promise<any> {
    const user = await this.authService.validateUser(username, password);
    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    return user;
  }
}
```

- Se activa con el guard `@UseGuards(LocalAuthGuard)`
- Extrae `username` y `password` del body
- Delega en `AuthService.validateUser()` la verificación de credenciales
- Si falla, lanza `UnauthorizedException`

### 5.2 JwtStrategy (verificación de token)

**Archivo:** `strategies/jwt.strategy.ts`

```typescript
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET!,
    });
  }

  async validate(payload: any) {
    return {
      id: payload.sub,
      username: payload.username,
      email: payload.email,
      id_rol: payload.id_rol,
    };
  }
}
```

| Opción | Descripción |
|---|---|
| `jwtFromRequest` | Extrae el token del header `Authorization: Bearer <token>` |
| `ignoreExpiration: false` | Rechaza tokens vencidos (valida `exp`) |
| `secretOrKey` | Usa la misma clave secreta para verificar la firma |

- `validate()` se ejecuta solo si el token es válido (no vencido, firma correcta)
- El objeto retornado se inyecta como `req.user` en el controlador

---

## 6. Guards

### 6.1 JwtAuthGuard

**Archivo:** `guards/jwt-auth.guard.ts`

```typescript
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
```

- Protege rutas que requieren autenticación
- Si el token falta, es inválido o está vencido → devuelve `401 Unauthorized`

**Uso:**

```typescript
@UseGuards(JwtAuthGuard)
@Get('profile')
getProfile(@Request() req: any) {
  return req.user;
}
```

### 6.2 AdminGuard

**Archivo:** `guards/admin.guard.ts`

```typescript
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly usuariosService: UsuariosService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    const usuario = await this.usuariosService.findOne(user.id);
    if (!usuario || usuario.rol.rol_user !== 'Administrador') {
      throw new ForbiddenException('Solo los administradores pueden realizar esta acción');
    }
    return true;
  }
}
```

- Se usa **después** de `JwtAuthGuard`
- Consulta la base de datos para confirmar que el rol del usuario es `Administrador`
- Si no es admin → devuelve `403 Forbidden`

**Uso combinado:**

```typescript
@UseGuards(JwtAuthGuard, AdminGuard)
@Post()
create() { ... }
```

### 6.3 LocalAuthGuard

**Archivo:** `guards/local-auth.guard.ts`

```typescript
@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {}
```

- Protege la ruta `POST /api/auth/login`
- Activa `LocalStrategy` para validar credenciales

---

## 7. AuthController

**Archivo:** `auth.controller.ts`

| Endpoint | Método | Guard | Descripción |
|---|---|---|---|
| `/api/auth/login` | `POST` | `LocalAuthGuard` | Valida credenciales, retorna `{ access_token, user }` |
| `/api/auth/register` | `POST` | — | Crea usuario + retorna token |
| `/api/auth/profile` | `GET` | `JwtAuthGuard` | Retorna datos del usuario autenticado |

---

## 8. AuthService

**Archivo:** `auth.service.ts`

### `validateUser(username, password)`

1. Busca usuario por `username` en `UsuariosService`
2. Verifica que la cuenta esté activa (`is_active`)
3. Verifica que no esté bloqueada (`intentos < maximo_intentos`)
4. Compara contraseña con `bcrypt.compare()`
5. Si password incorrecto → incrementa contador de intentos
6. Si password correcto → resetea intentos, actualiza `last_login`
7. Retorna el usuario **sin el campo password**

### `login(user)`

```typescript
async login(user: any) {
  const payload = {
    sub: user.id,
    username: user.username,
    email: user.email,
    id_rol: user.rol?.id_rol,
  };
  return {
    access_token: this.jwtService.sign(payload),
    user: { id, nombre, apellido, email, username, rol },
  };
}
```

- Construye el payload con los datos que viajarán en el JWT
- Firma el token con `JwtService.sign()`
- Retorna el token + datos del usuario (sin password)

### `register(dto)`

1. Crea el usuario vía `UsuariosService.create()` (hashea password con bcrypt)
2. Recupera el usuario completo
3. Retorna `login(fullUser)` → token + datos

---

## 9. Payload del JWT

```json
{
  "sub": "uuid-del-usuario",
  "username": "jperez",
  "email": "jperez@example.com",
  "id_rol": 1,
  "iat": 1712345678,
  "exp": 1712432078
}
```

| Claim | Descripción |
|---|---|
| `sub` | `id` del usuario (UUID) |
| `username` | Nombre de usuario |
| `email` | Correo electrónico |
| `id_rol` | ID del rol (1=Admin, 2=Doctor, 3=Secretaria) |
| `iat` | Fecha/hora de emisión (Unix timestamp) |
| `exp` | Fecha/hora de expiración (Unix timestamp, por defecto 24h) |

---

## 10. Frontend — Consumo del token

### `api.ts` — Inyección del token

**Archivo:** `frontend-nextjs/src/lib/api.ts`

```typescript
function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  // ...manejo de errores
}
```

- Lee el token de `localStorage` (clave `'token'`)
- Lo agrega automáticamente a todas las peticiones como `Authorization: Bearer <token>`
- Si hay error, lanza `ApiError` con `status` y `data`

### AuthProvider — Persistencia del JWT

**Archivo:** `providers/AuthProvider.tsx`

- Al hacer login exitoso, guarda `access_token` en `localStorage`
- Al cargar la app, verifica si hay token en `localStorage`
- Si hay token, hace `GET /api/auth/profile` para validar que sigue siendo válido
- Si el profile falla (token vencido/inválido), limpia el token y redirige a login

### Logout

- Elimina la clave `'token'` de `localStorage`
- Limpia el estado del usuario en el contexto
- Redirige a `/login`

---

## 11. Variables de entorno

### Backend (`.env`)

```env
JWT_SECRET=7f3e5a1b2c8d4e6f9a0b3c5d7e8f2a1b4c6d8e0f3a5b7c9d1e3f5a7b9c0d2e4f
JWT_EXPIRATION=24h
```

| Variable | Descripción | Default |
|---|---|---|
| `JWT_SECRET` | Clave secreta para firmar/verificar tokens | **(requerido)** |
| `JWT_EXPIRATION` | Tiempo de expiración del token | `24h` |

> **Seguridad:** `JWT_SECRET` debe ser una cadena larga y aleatoria. Nunca compartirla ni subirla a Git.

---

## 12. Protección de rutas por rol

El flujo completo de autorización para rutas administrativas:

```
Petición → JwtAuthGuard → ¿Token válido?
    ├── No  → 401 Unauthorized
    └── Sí  → AdminGuard → ¿Rol = Administrador?
              ├── No  → 403 Forbidden
              └── Sí  → Acceso concedido al controlador
```

---

## 13. Manejo de errores HTTP

| Código | Significado | Causa común |
|---|---|---|
| `401` | Unauthorized | Token faltante, inválido o vencido |
| `403` | Forbidden | Usuario autenticado pero sin permisos (ej: no es admin) |
| `409` | Conflict | Usuario ya existe (registro con email duplicado) |

---

## 14. Seguridad

- **Contraseñas hasheadas** con `bcryptjs` (salt rounds por defecto: 10)
- **Bloqueo por intentos** — después de `maximo_intentos` fallidos, la cuenta se bloquea
- **Cuenta desactivada** — `is_active = false` impide el login incluso con credenciales correctas
- **JWT firmado con HMAC-SHA256** — el payload no puede ser modificado sin conocer `JWT_SECRET`
- **Expiración del token** — por defecto 24h; el frontend debe re-autenticar al expirar
- **Token en localStorage** — no se usa cookie (por diseño); vulnerable a XSS si lo hubiera

---

*Documento generado para el proyecto Control Pacientes Pediátrico.*
