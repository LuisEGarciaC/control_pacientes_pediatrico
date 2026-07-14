# Docker — Control Pacientes Pediátrico

## 1. ¿Qué es Docker?

Docker es una plataforma de contenedores que permite ejecutar aplicaciones y servicios de forma aislada sin instalarlos directamente en el sistema operativo anfitrión.

En este proyecto se usa exclusivamente para **PostgreSQL 14.3**, evitando instalar el motor de base de datos localmente.

---

## 2. Instalación de Docker

### Windows (Docker Desktop)

1. Descargar Docker Desktop desde: [https://www.docker.com/products/docker-desktop/](https://www.docker.com/products/docker-desktop/)
2. Ejecutar el instalador y marcar la opción **"Use WSL 2 instead of Hyper-V"** (recomendado)
3. Una vez instalado, abrir Docker Desktop y aceptar los términos
4. Verificar la instalación:
   ```bash
   docker --version
   docker compose version
   ```

### Linux (Ubuntu/Debian)

```bash
# Actualizar paquetes
sudo apt update

# Instalar dependencias
sudo apt install ca-certificates curl gnupg

# Agregar clave GPG oficial
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

# Agregar repositorio
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Instalar Docker Engine + Compose plugin
sudo apt update
sudo apt install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Verificar
docker --version
docker compose version
```

---

## 3. Imágenes utilizadas

### `postgres:14.3`

| Propiedad            | Valor                                               |
| -------------------- | --------------------------------------------------- |
| Imagen               | `postgres:14.3`                                     |
| Versión PostgreSQL   | 14.3                                                |
| Tamaño aprox.        | ~380 MB                                             |
| Base                 | Debian Bullseye (no Alpine, para estabilidad)       |
| Puerto interno       | 5432                                                |
| Variables de entorno | `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` |

**¿Por qué 14.3?** Es la versión probada y estable con TypeORM v1.0.0 del proyecto. No hay restricción técnica que impida una versión superior, pero no se ha testeado.

---

## 4. Archivo `docker-compose.yml`

Ubicación: `backend/docker-compose.yml`

```yaml
services:
  db:
    image: postgres:14.3
    restart: always
    ports:
      - "${DB_PORT}:5432"
    environment:
      POSTGRES_USER: ${DB_USERNAME}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: ${DB_NAME}
    container_name: pacientes_db
    volumes:
      - ./postgres:/var/lib/postgresql/data
```

### Explicación línea por línea

| Elemento                                       | Descripción                                                                                                                                                             |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `services.db`                                  | Define un servicio llamado `db` (único en el proyecto)                                                                                                                  |
| `image: postgres:14.3`                         | Imagen oficial de PostgreSQL versión 14.3                                                                                                                               |
| `restart: always`                              | El contenedor se reinicia automáticamente si se detiene o crashea                                                                                                       |
| `ports: "${DB_PORT}:5432"`                     | Mapea el puerto del host (definido en `.env` como `DB_PORT=5432`) al puerto interno 5432 del contenedor                                                                 |
| `POSTGRES_USER`                                | Usuario administrador, leído desde `.env` → `DB_USERNAME=postgres`                                                                                                      |
| `POSTGRES_PASSWORD`                            | Contraseña del usuario, leída desde `.env` → `DB_PASSWORD=MySecr3tPassWord@as2`                                                                                         |
| `POSTGRES_DB`                                  | Nombre de la base de datos a crear al iniciar, leído desde `.env` → `DB_NAME=CompanyControlDB`                                                                          |
| `container_name: pacientes_db`                 | Nombre fijo del contenedor para referencia rápida                                                                                                                       |
| `volumes: ./postgres:/var/lib/postgresql/data` | Monta el directorio local `./postgres/` dentro del contenedor en la ruta donde PostgreSQL guarda los datos. **Esto persiste los datos entre reinicios del contenedor.** |

### Variables de entorno (`.env`)

El archivo `backend/.env` provee los valores que `docker-compose.yml` inyecta:

```env
DB_PASSWORD=MySecr3tPassWord@as2
DB_NAME=CompanyControlDB
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
```

> **Importante:** `DB_HOST` no se usa en el compose, sino en la conexión desde NestJS (`app.module.ts`) para apuntar a `localhost` cuando la app corre fuera del contenedor.

---

## 5. Flujo de trabajo

### 5.1 Iniciar PostgreSQL

```bash
cd backend
docker compose up -d
```

- Descarga la imagen `postgres:14.3` (solo la primera vez)
- Crea el contenedor `pacientes_db`
- Crea la base de datos `CompanyControlDB` con usuario `postgres`
- Expone el puerto 5432 en localhost
- El flag `-d` (detach) lo ejecuta en segundo plano

### 5.2 Verificar que está corriendo

```bash
docker compose ps
```

Salida esperada:

```
NAME          IMAGE            COMMAND                  SERVICE   PORTS                    STATUS
pacientes_db  postgres:14.3    "docker-entrypoint.s…"   db        0.0.0.0:5432->5432/tcp   Up (healthy)
```

### 5.3 Detener PostgreSQL

```bash
docker compose down
```

- Detiene el contenedor
- **No elimina los datos** (están en `./postgres/`)

### 5.4 Detener y eliminar volumen de datos

```bash
docker compose down -v
```

> **Cuidado:** Elimina todos los datos de la base de datos. Útil para resetear el entorno de desarrollo.

### 5.5 Ver logs

```bash
docker compose logs -f
```

---

## 6. Conexión desde NestJS

En `backend/src/app.module.ts`:

```typescript
TypeOrmModule.forRootAsync({
  useFactory: (config: ConfigService) => ({
    type: 'postgres',
    host: config.get<string>('DB_HOST', 'localhost'),  // → localhost
    port: config.get<number>('DB_PORT', 5432),          // → 5432
    username: config.get<string>('DB_USERNAME', 'postgres'),
    password: config.get<string>('DB_PASSWORD'),
    database: config.get<string>('DB_NAME'),
    entities: [__dirname + '/**/*.entity{.ts,.js}'],
    synchronize: config.get<string>('NODE_ENV') !== 'production',
  }),
}),
```

La aplicación NestJS corre **fuera** del contenedor, en el host. Se conecta a PostgreSQL vía `localhost:5432`.

---

## 7. Comandos útiles

### Acceder al contenedor

```bash
docker exec -it pacientes_db psql -U postgres -d CompanyControlDB
```

Esto abre una shell de `psql` dentro de la base de datos.

### Listar tablas (desde psql)

```sql
\dt
```

### Listar bases de datos

```bash
docker exec -it pacientes_db psql -U postgres -c "\l"
```

### Ver espacio usado

```bash
docker exec -it pacientes_db psql -U postgres -d CompanyControlDB -c "SELECT pg_database_size('CompanyControlDB')/1024/1024 AS size_mb;"
```

### Copia de seguridad manual

```bash
docker exec -t pacientes_db pg_dump -U postgres CompanyControlDB > backup.sql
```

### Restaurar backup

```bash
docker exec -i pacientes_db psql -U postgres -d CompanyControlDB < backup.sql
```

---

## 8. Solución de problemas

### Puerto 5432 ocupado

Si otro servicio (o una instalación local de PostgreSQL) está usando el puerto 5432:

1. Cambiar `DB_PORT` en `.env` a otro valor, ej: `DB_PORT=5433`
2. Actualizar también `PORT` en las variables si es necesario
3. Re-ejecutar `docker compose up -d`

Para ver qué está usando el puerto:

```bash
netstat -ano | findstr :5432
```

### Contenedor no inicia

Revisar logs:

```bash
docker compose logs db
```

Causas comunes:

- El directorio `./postgres/` tiene permisos incorrectos (en Linux: `sudo chown -R 1000:1000 postgres/`)
- La contraseña en `.env` contiene caracteres especiales sin escapar
- Docker Desktop no está ejecutándose (Windows)

### Error de autenticación al conectar

Verificar que las credenciales en `.env` coinciden con las del contenedor. Si se cambió `.env` después del primer `up`, es necesario:

```bash
docker compose down -v
docker compose up -d
```

Esto elimina el volumen y recrea la base de datos con las nuevas credenciales.

### Docker Desktop no arranca (Windows)

- Asegurar que WSL 2 está instalado: `wsl --set-default-version 2`
- Habilitar virtualización en BIOS
- Ejecutar PowerShell como administrador: `Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Hyper-V -All`

---

## 9. Diagrama de arquitectura

```
┌─────────────────────────────────────────────────┐
│                 HOST (tu PC)                      │
│                                                   │
│  ┌──────────────────────┐  ┌──────────────────┐  │
│  │   NestJS (Node)       │  │   Contenedor      │  │
│  │   Puerto 3000         │  │   pacientes_db    │  │
│  │                       │  │                   │  │
│  │   app.module.ts ──────┼──┼─► localhost:5432  │  │
│  │   TypeORM             │  │   PostgreSQL 14.3 │  │
│  └──────────────────────┘  │                   │  │
│                             │   Volumen:        │  │
│  ┌──────────────────────┐  │   ./postgres/      │  │
│  │   Next.js (Node)      │  └──────────────────┘  │
│  │   Puerto 4200         │                        │
│  │                       │                        │
│  │   http://localhost    │                        │
│  │   :3000/api/* ────────┼──► NestJS             │
│  └──────────────────────┘                        │
└─────────────────────────────────────────────────┘
```

---

## 10. Resumen de comandos

| Acción             | Comando                                                                         |
| ------------------ | ------------------------------------------------------------------------------- |
| Iniciar PostgreSQL | `cd backend && docker compose up -d`                                            |
| Detener PostgreSQL | `cd backend && docker compose down`                                             |
| Ver estado         | `docker compose ps`                                                             |
| Ver logs           | `docker compose logs -f`                                                        |
| Reset completo     | `docker compose down -v && docker compose up -d`                                |
| Acceder a psql     | `docker exec -it pacientes_db psql -U postgres -d CompanyControlDB`             |
| Backup             | `docker exec -t pacientes_db pg_dump -U postgres CompanyControlDB > backup.sql` |

---

_Documento generado para el proyecto Control Pacientes Pediátrico._
