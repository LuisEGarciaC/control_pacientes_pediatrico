# Variables de Entorno (.env)

## 1. Archivo

**Ubicación:** `backend/.env`

El proyecto usa `@nestjs/config` con `ConfigModule.forRoot({ isGlobal: true })`, lo que hace que todas las variables estén disponibles en cualquier módulo sin necesidad de importar `ConfigModule`.

---

## 2. Lista completa

```env
# ===========================================
# Base de datos PostgreSQL
# ===========================================
DB_PASSWORD=MySecr3tPassWord@as2
DB_NAME=CompanyControlDB
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres

# ===========================================
# Servidor NestJS
# ===========================================
PORT=3000
NODE_ENV=development
GLOBAL_PREFIX=api

# ===========================================
# URLs
# ===========================================
BASE_URL=http://localhost:3000/api
FRONT_URL=http://localhost:4200

# ===========================================
# JWT (Autenticación)
# ===========================================
JWT_SECRET=mYs3cr3tK3y_R@Andom
JWT_EXPIRATION=24h

# ===========================================
# document builder doc
# ===========================================
SET_TITLE=Control Pacientes Pediátrico API
SET_DESCRIPTION=API REST para el control de pacientes pediátricos
SET_VERSION=1.0.0
```

---

## 3. Variables por categoría

### 3.1 Base de datos

| Variable | Valor actual | Default en código | Se usa en |
|---|---|---|---|
| `DB_PASSWORD` | `MySecr3tPassWord@as2` | — | `app.module.ts` → TypeORM `password` |
| `DB_NAME` | `CompanyControlDB` | — | `app.module.ts` → TypeORM `database`, `docker-compose.yml` |
| `DB_HOST` | `localhost` | `localhost` | `app.module.ts` → TypeORM `host` |
| `DB_PORT` | `5432` | `5432` | `app.module.ts` → TypeORM `port`, `docker-compose.yml` → puerto host |
| `DB_USERNAME` | `postgres` | `postgres` | `app.module.ts` → TypeORM `username`, `docker-compose.yml` |

### 3.2 Servidor

| Variable | Valor actual | Default en código | Se usa en |
|---|---|---|---|
| `PORT` | `3000` | `3000` | `main.ts` → `app.listen(PORT)` |
| `NODE_ENV` | `development` | — | `app.module.ts` → controla `synchronize` |
| `GLOBAL_PREFIX` | `api` | `api` | `main.ts` → `app.setGlobalPrefix()` |

### 3.3 URLs

| Variable | Valor actual | Default en código | Se usa en |
|---|---|---|---|
| `BASE_URL` | `http://localhost:3000/api` | — | Documentación / referencia |
| `FRONT_URL` | `http://localhost:4200` | `http://localhost:4200` | `main.ts` → CORS `origin` |

### 3.4 JWT

| Variable | Valor actual | Default en código | Se usa en |
|---|---|---|---|
| `JWT_SECRET` | `mYs3cr3tK3y_R@Andom` | — | `JwtStrategy` y `JwtModule` → `secret` |
| `JWT_EXPIRATION` | `24h` | `24h` | `JwtModule` → `signOptions.expiresIn` |

### 3.5 Swagger

| Variable | Valor actual | Default en código | Se usa en |
|---|---|---|---|
| `SET_TITLE` | `Control Pacientes Pediátrico API` | `API DOCUMENTATION` | `main.ts` → `DocumentBuilder.setTitle()` |
| `SET_DESCRIPTION` | `API REST para el control de pacientes pediátricos` | `API REST del sistema` | `main.ts` → `DocumentBuilder.setDescription()` |
| `SET_VERSION` | `1.0.0` | `1.0.0` | `main.ts` → `DocumentBuilder.setVersion()` |

---

## 4. Comportamiento según `NODE_ENV`

| `NODE_ENV` | `synchronize` | Uso |
|---|---|---|
| `development` (default) | `true` | TypeORM crea/actualiza tablas automáticamente |
| `production` | `false` | No modifica esquema. Requiere migraciones manuales |
| `test` | `true` | Tablas creadas para tests |

```typescript
synchronize: config.get<string>('NODE_ENV') !== 'production',
```

---

## 5. Variables usadas en `docker-compose.yml`

El archivo `docker-compose.yml` lee directamente del `.env`:

```yaml
db:
  image: postgres:14.3
  ports:
    - "${DB_PORT}:5432"
  environment:
    POSTGRES_USER: ${DB_USERNAME}
    POSTGRES_PASSWORD: ${DB_PASSWORD}
    POSTGRES_DB: ${DB_NAME}
```

---

## 6. Cómo acceder a las variables en código

```typescript
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MiServicio {
  constructor(private config: ConfigService) {}

  metodo() {
    const dbHost = this.config.get<string>('DB_HOST', 'localhost');
    const port = this.config.get<number>('PORT', 3000);
    const jwtExp = this.config.get<string>('JWT_EXPIRATION', '24h');
  }
}
```

El `ConfigModule` es `isGlobal: true`, por lo que no necesita ser importado en cada módulo.

---

## 7. Seguridad

| Práctica | Estado |
|---|---|
| `.env` en `.gitignore` | ✅ No se sube a Git |
| `JWT_SECRET` largo y aleatorio | ✅ |
| Contraseña de BD fuerte | ✅ |
| No usar valores sensibles por defecto | ✅ (no hay defaults para `JWT_SECRET`, `DB_PASSWORD`) |
| Variables de producción diferentes | ⚠️ Deben definirse en el entorno de producción |

---

## 8. Variables requeridas vs opcionales

| Variable | Requerida | Default |
|---|---|---|
| `DB_PASSWORD` | ✅ Sí | — |
| `DB_NAME` | ✅ Sí | — |
| `JWT_SECRET` | ✅ Sí | — |
| `DB_HOST` | ❌ No | `localhost` |
| `DB_PORT` | ❌ No | `5432` |
| `DB_USERNAME` | ❌ No | `postgres` |
| `PORT` | ❌ No | `3000` |
| `FRONT_URL` | ❌ No | `http://localhost:4200` |
| `JWT_EXPIRATION` | ❌ No | `24h` |
| `NODE_ENV` | ❌ No | `undefined` (se trata como development) |
| `GLOBAL_PREFIX` | ❌ No | `api` |
| `SET_TITLE` | ❌ No | `API DOCUMENTATION` |
| `SET_DESCRIPTION` | ❌ No | `API REST del sistema` |
| `SET_VERSION` | ❌ No | `1.0.0` |
| `BASE_URL` | ❌ No | (solo referencia) |

---

## 9. Ejemplo para producción

```env
# Base de datos
DB_PASSWORD=Str0ng!ProdP@ss
DB_NAME=control_pacientes_prod
DB_HOST=postgres-prod.internal
DB_PORT=5432
DB_USERNAME=postgres

# Servidor
PORT=3000
NODE_ENV=production
GLOBAL_PREFIX=api

# URLs
BASE_URL=https://api.mipaciente.com
FRONT_URL=https://app.mipaciente.com

# JWT
JWT_SECRET=una-cadena-muy-larga-y-aleatoria-de-64-caracteres
JWT_EXPIRATION=24h

# Swagger
SET_TITLE=Control Pacientes Pediátrico API (Producción)
SET_DESCRIPTION=API REST en producción
SET_VERSION=1.0.0
```

*Documento generado para el proyecto Control Pacientes Pediátrico.*
