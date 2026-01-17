# Contactship Mini - Microservicio de Gestión de Leads

<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

Microservicio backend desarrollado con NestJS y TypeScript para la gestión de leads, con integración de IA, sincronización automática desde APIs externas, cache con Redis y colas de trabajo.

## 📋 Descripción

Contactship Mini es un microservicio que permite gestionar leads de forma manual y automática. Los leads pueden crearse manualmente mediante endpoints HTTP y también se sincronizan automáticamente desde la API pública [Random User Generator](https://randomuser.me). El sistema incluye integración con IA para generar resúmenes automáticos de leads, cache con Redis para optimizar consultas y colas de trabajo para procesamiento asíncrono.

## 🚀 Características

- ✅ **CRUD completo de leads** con validaciones
- ✅ **Sincronización automática** desde Random User Generator API (CRON cada hora)
- ✅ **Integración con IA** (OpenAI) para generar resúmenes y próximas acciones
- ✅ **Cache con Redis** para optimizar consultas de detalle de leads
- ✅ **Colas de trabajo** (Bull) para procesamiento asíncrono
- ✅ **Autenticación** con API Key
- ✅ **Deduplicación** de leads por email
- ✅ **Logs estructurados** y manejo consistente de errores
- ✅ **Documentación Swagger** completa

## 🛠️ Stack Tecnológico

- **Framework:** NestJS 11.x
- **Lenguaje:** TypeScript
- **Base de datos:** PostgreSQL (Supabase)
- **ORM:** Sequelize con sequelize-typescript
- **Cache:** Redis
- **Colas:** Bull (BullMQ)
- **IA:** OpenAI GPT-3.5-turbo
- **Validación:** class-validator, class-transformer
- **Documentación:** Swagger/OpenAPI

## 📦 Requisitos Previos

- Node.js >= 18.x
- npm >= 9.x o yarn >= 1.22.x
- PostgreSQL >= 13.x (o cuenta de Supabase)
- Redis >= 6.x
- Cuenta de OpenAI con API Key

## 🔧 Instalación

1. **Clonar el repositorio**

```bash
git clone <repository-url>
cd contactship-mini
```

1. **Instalar dependencias**

```bash
npm install
```

1. **Configurar variables de entorno**

```bash
cp .env.example .env
```

1. **Editar `.env` con tus configuraciones**

```env
# Database (PostgreSQL/Supabase)
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=your_username
DB_PASSWORD=your_password
DB_PREFIX=contactship
APP_STAGE=development
DB_SYNC=true

# Redis (Cache + Colas)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
CACHE_TTL=300

# Security
API_KEY=your-secret-api-key-here

# Server
OFFLINE_PORT=3000

# OpenAI (IA)
OPENAI_API_KEY=sk-your-openai-api-key-here
```

1. **Compilar el proyecto**

```bash
npm run build
```

## ▶️ Ejecución

### Desarrollo

```bash
npm run start:dev
```

### Producción

```bash
npm run start:prod
```

### Modo debug

```bash
npm run start:debug
```

## 📡 Endpoints API

### Autenticación

Todos los endpoints requieren autenticación mediante API Key en el header:

```
x-api-key: your-api-key-here
```

### Documentación Swagger

Una vez iniciado el servidor, accede a la documentación interactiva en:

```
http://localhost:3000/doc
```

### Endpoints Disponibles

#### 1. Crear Lead

```http
POST /leads/create-lead
Content-Type: application/json
x-api-key: your-api-key

{
  "first_name": "John",
  "last_name": "Doe",
  "email": "john.doe@example.com",
  "phone": "+1234567890",
  "source": "manual",
  "external_id": "ext_12345",
  "summary": "Interested in product X",
  "next_action": "Follow up next week"
}
```

**Respuesta:**

```json
{
  "id": "ac2111a5-e192-47ec-9bc2-c8242a870487",
  "first_name": "John",
  "last_name": "Doe",
  "email": "john.doe@example.com",
  "phone": "+1234567890",
  "source": "manual",
  "external_id": "ext_12345",
  "summary": "Interested in product X",
  "next_action": "Follow up next week",
  "created_at": "2024-03-01T03:34:39.424Z",
  "updated_at": "2024-03-01T03:34:39.424Z"
}
```

#### 2. Listar Leads

```http
GET /leads
x-api-key: your-api-key
```

**Respuesta:**

```json
[
  {
    "id": "ac2111a5-e192-47ec-9bc2-c8242a870487",
    "first_name": "John",
    "last_name": "Doe",
    "email": "john.doe@example.com",
    ...
  }
]
```

#### 3. Obtener Detalle de Lead (con Cache)

```http
GET /leads/:id
x-api-key: your-api-key
```

**Ejemplo:**

```http
GET /leads/ac2111a5-e192-47ec-9bc2-c8242a870487
x-api-key: your-api-key
```

**Respuesta:** Lead completo (cached en Redis por 5 minutos)

#### 4. Generar Resumen con IA

```http
POST /leads/:id/summarize
x-api-key: your-api-key
```

**Ejemplo:**

```http
POST /leads/ac2111a5-e192-47ec-9bc2-c8242a870487/summarize
x-api-key: your-api-key
```

**Respuesta:**

```json
{
  "message": "Summarize job queued successfully",
  "leadId": "ac2111a5-e192-47ec-9bc2-c8242a870487"
}
```

**Nota:** El resumen se procesa de forma asíncrona. El lead se actualizará con los campos `summary` y `next_action` una vez completado el procesamiento.

## 🔄 Procesos Automáticos

### Sincronización Automática de Leads

El sistema ejecuta automáticamente una sincronización cada hora que:

1. Obtiene 10 nuevos registros de [Random User Generator API](https://randomuser.me)
2. Verifica duplicados por email antes de crear
3. Crea leads con `source: "external"`
4. Procesa en cola de trabajo para no bloquear el sistema
5. Genera logs de estadísticas (created, skipped)

**Configuración:**

- Frecuencia: Cada hora (`CronExpression.EVERY_HOUR`)
- Cantidad: 10 registros por ejecución
- Deduplicación: Por email
- Cola: `lead-sync`

## 🗄️ Base de Datos

### Modelo Lead

```typescript
{
  id: UUID (PK, auto-generado)
  first_name: string (required)
  last_name: string (required)
  email: string (required, unique, indexed)
  phone?: string (optional)
  source: enum('manual' | 'external') (required)
  external_id?: string (optional)
  summary?: string (optional, TEXT)
  next_action?: string (optional)
  created_at: Date (auto)
  updated_at: Date (auto)
  deleted_at?: Date (soft delete)
}
```

### Configuración de Base de Datos

- **ORM:** Sequelize con sequelize-typescript
- **Soft Delete:** Habilitado (`paranoid: true`)
- **Timestamps:** Automáticos
- **Sincronización:** Controlada por variable `DB_SYNC` (solo desarrollo)

## 🔐 Seguridad

### Autenticación con API Key

- **Guard Global:** `ApiKeyGuard` protege todos los endpoints
- **Header:** `x-api-key` o `api-key`
- **Configuración:** Variable de entorno `API_KEY`
- **Decorador:** `@Public()` para marcar endpoints públicos (si es necesario)

## 💾 Cache

### Redis Cache

- **Implementación:** En `GET /leads/:id`
- **TTL:** 300 segundos (5 minutos) - Configurable via `CACHE_TTL`
- **Key Pattern:** `lead:{id}`
- **Invalidación:** Disponible cuando se actualiza un lead

## 🎯 Colas de Trabajo

### Bull Queues

El sistema utiliza Bull con Redis para procesamiento asíncrono:

1. **`lead-summarize`**: Procesa resúmenes generados con IA
2. **`lead-sync`**: Procesa sincronizaciones externas

**Configuración:** Misma conexión Redis que el cache

## 🤖 Integración con IA

### OpenAI GPT-3.5-turbo

- **Servicio:** `AiService`
- **Modelo:** GPT-3.5-turbo
- **Formato de respuesta:** JSON estricto

  ```json
  {
    "summary": "string",
    "next_action": "string"
  }
  ```

- **Procesamiento:** Asíncrono mediante cola Bull
- **Configuración:** Variable de entorno `OPENAI_API_KEY`

## 📝 Scripts Disponibles

```bash
# Desarrollo
npm run start:dev        # Inicia en modo desarrollo (watch)

# Producción
npm run build            # Compila el proyecto
npm run start:prod       # Inicia en modo producción

# Calidad de código
npm run lint             # Ejecuta ESLint (fix automático cuando es posible)
npm run format           # Formatea código con Prettier
```

## 🐳 Instalación y ejecución con Docker

Se incluye `Dockerfile` y `docker-compose.yml` para facilitar el despliegue local con PostgreSQL y Redis.

1) Copia el ejemplo de variables y edítalo:

```bash
cp .env.example .env
# editar .env y completar DB_PASSWORD, API_KEY, OPENAI_API_KEY, REDIS_PASSWORD si aplica
```

1) Levantar el stack con Docker Compose (construye la imagen y crea contenedores):

```bash
docker-compose --env-file .env up --build -d
```

1) Verificar servicios y logs:

```bash
docker-compose ps
docker-compose logs -f app
docker-compose logs -f db
docker-compose logs -f redis
```

Notas sobre `docker-compose.yml`:

- El servicio `app` usa `env_file: .env` y toma variables como `DB_PASSWORD`, `API_KEY`, `OPENAI_API_KEY` y `REDIS_PASSWORD` desde allí.
- `DB_SYNC=true` permite que Sequelize sincronice el esquema automáticamente (sólo usar en desarrollo).
- No dejar secretos en el repo; usa `.env` excluido en git o administradores de secretos.

Si necesitas probar correo localmente, puedes añadir `mailhog` al `docker-compose.yml` y apuntar el cliente SMTP a `mailhog:1025` (ver sección "Correo (SMTP)" abajo).

## ✉️ Correo (SMTP)

El proyecto no tiene un servicio de envío de correos activado por defecto, pero puedes integrarlo fácilmente usando `nodemailer` o servicios externos. A continuación los pasos recomendados:

1) Variables de entorno recomendadas (añadirlas a `.env`):

```
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=smtp_user
SMTP_PASS=smtp_password
SMTP_SECURE=false # true si usas TLS en el puerto 465
```

1) Probar correo en local con MailHog (Docker):

```yaml
# ejemplo para añadir a docker-compose.yml
mailhog:
  image: mailhog/mailhog
  ports:
    - '1025:1025' # SMTP
    - '8025:8025' # UI web
```

Luego apunta `SMTP_HOST=mailhog` y `SMTP_PORT=1025` en tu `.env`.

1) Ejemplo básico de envío con `nodemailer` (servicio dentro de la app):

```ts
// ejemplo conceptual (crear un servicio si lo necesitas)
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

await transporter.sendMail({
  from: 'no-reply@example.com',
  to: 'recipient@example.com',
  subject: 'Prueba',
  text: 'Hola desde Contactship Mini',
});
```

1) Probar la UI de MailHog: `http://localhost:8025`

## 🤖 OpenAI (IA)

Para habilitar las funciones de IA necesitas una cuenta en OpenAI y una API Key.

1) Obtener API Key:

- Regístrate en <https://platform.openai.com/>
- En el panel, crea o copia tu API Key.

1) Añadir a `.env`:

```
OPENAI_API_KEY=sk-xxxx
```

1) Comportamiento durante la ejecución:

- Si `OPENAI_API_KEY` no está configurada, `AiService` deshabilita las llamadas externas y devuelve resúmenes mock para desarrollo.
- Los requests a OpenAI se realizan desde la cola `lead-summarize` (asíncrono); revisa logs si hay errores.

1) Manejo de errores comunes:

- `unsupported_country_region_territory`: el servicio cae a un mock y el sistema sigue funcionando.
- Para problemas de cuota o rechazo, revisa tu panel de OpenAI y los logs del servicio.

## 📊 Estructura del Proyecto

```
src/
├── app.module.ts              # Módulo raíz
├── main.ts                    # Bootstrap y configuración
├── filters/                   # Filtros globales de excepciones
│   ├── global.filter.ts
│   └── http.exception.filter.ts
└── modules/
    ├── _global/               # Utilidades compartidas
    │   ├── exceptions/
    │   └── interfaces/
    ├── auth/                  # Autenticación
    │   ├── guards/
    │   └── decorators/
    ├── cache/                 # Redis cache
    │   └── services/
    ├── queue/                 # Bull queues
    ├── ai/                    # Integración OpenAI
    │   └── services/
    ├── sync/                  # Sincronización externa
    │   ├── services/
    │   ├── processors/
    │   └── schedulers/
    └── lead/                  # Módulo principal
        ├── controllers/
        ├── services/
        ├── repositories/
        ├── schemas/
        ├── dtos/
        ├── enums/
        └── processors/
```

## 🔍 Variables de Entorno

### Base de Datos (PostgreSQL/Supabase)

- `DB_HOST`: Host de la base de datos (default: localhost)
- `DB_PORT`: Puerto de la base de datos (default: 5432)
- `DB_USERNAME`: Usuario de la base de datos
- `DB_PASSWORD`: Contraseña de la base de datos
- `DB_PREFIX`: Prefijo del nombre de la base de datos
- `APP_STAGE`: Entorno (development, production, etc.)
- `DB_SYNC`: Sincronizar schema automáticamente (solo desarrollo: true)

### Redis

- `REDIS_HOST`: Host de Redis (default: localhost)
- `REDIS_PORT`: Puerto de Redis (default: 6379)
- `REDIS_PASSWORD`: Contraseña de Redis (opcional)
- `CACHE_TTL`: TTL del cache en segundos (default: 300)

### Seguridad

- `API_KEY`: API Key para autenticación (requerida)

### Servidor

- `OFFLINE_PORT`: Puerto del servidor (default: 3000)

### OpenAI

- `OPENAI_API_KEY`: API Key de OpenAI (requerida para funcionalidad de IA)

## 🐛 Troubleshooting

### Error: "API Key is required"

- Verifica que estés enviando el header `x-api-key` en todas las peticiones
- Verifica que la variable `API_KEY` esté configurada en `.env`

### Error: "OpenAI is not configured"

- Verifica que la variable `OPENAI_API_KEY` esté configurada en `.env`
- Verifica que la API Key sea válida

### Error de conexión a PostgreSQL

- Verifica que PostgreSQL esté corriendo
- Verifica las variables de entorno de base de datos
- Verifica que la base de datos exista o que `DB_SYNC=true` para crearla automáticamente

### Error de conexión a Redis

- Verifica que Redis esté corriendo
- Verifica las variables de entorno de Redis
- Verifica la conexión: `redis-cli ping`

### Cache no funciona

- Verifica que Redis esté corriendo
- Verifica la configuración de Redis en `.env`
- Revisa los logs para errores de conexión

## 📚 Recursos Adicionales

- [NestJS Documentation](https://docs.nestjs.com)
- [Sequelize Documentation](https://sequelize.org/docs/v6/)
- [Bull Documentation](https://github.com/OptimalBits/bull)
- [OpenAI API Documentation](https://platform.openai.com/docs)
- [Random User Generator API](https://randomuser.me/documentation)

## 🧩 Ejemplos prácticos

Estas guías rápidas te ayudan a probar las partes principales del sistema: OpenAI (resúmenes) y envío de correo (SMTP) usando MailHog en local.

### Probar OpenAI (generar resumen de un lead)

1. Asegúrate de tener `OPENAI_API_KEY` en tu `.env` y Redis corriendo (necesario para las colas).

1. Crea un lead usando curl (reemplaza `API_KEY`):

```bash
curl -X POST http://localhost:3000/create-lead \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-api-key-here" \
  -d '{
    "first_name": "Test",
    "last_name": "User",
    "email": "test.user@example.com",
    "source": "manual"
  }'
```

1. Anota el `id` devuelto por la creación y encola el trabajo de resumen:

```bash
curl -X POST http://localhost:3000/leads/<LEAD_ID>/summarize \
  -H "x-api-key: your-api-key-here"
```

1. Verifica los logs del contenedor `app` o la salida local para ver el procesamiento; el worker tomará el job y llamará a OpenAI:

```bash
docker-compose logs -f app
# o si ejecutas localmente:
npm run start:dev
```

Notes:

- Si `OPENAI_API_KEY` no está configurada, `AiService` devolverá un resumen mock para desarrollo.

- Revisa `docker-compose logs -f app` y `docker-compose logs -f redis` si hay problemas con la cola.

### Probar SMTP en local con MailHog

1. Añade este servicio a tu `docker-compose.yml` (ejemplo):

```yaml
mailhog:
  image: mailhog/mailhog
  ports:
    - '1025:1025' # SMTP
    - '8025:8025' # UI web
```

1. Actualiza tu `.env` para usar MailHog en local:

```env
SMTP_HOST=mailhog
SMTP_PORT=1025
SMTP_USER=
SMTP_PASS=
SMTP_SECURE=false
```

1. Script Node.js rápido para probar envío (colócalo en `scripts/send-test-mail.js` y ejecútalo con `node`):

```js
import nodemailer from 'nodemailer';

async function sendTest() {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'localhost',
    port: Number(process.env.SMTP_PORT || 1025),
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });

  const info = await transporter.sendMail({
    from: 'no-reply@example.com',
    to: 'you@example.com',
    subject: 'Test MailHog',
    text: 'Prueba de correo desde Contactship Mini',
  });

  console.log('Sent:', info.messageId);
}

sendTest().catch((err) => console.error(err));
```

1. Abre la UI de MailHog en `http://localhost:8025` para ver los correos enviados.

### Comandos útiles

- Levantar la pila (build + detach):

```bash
docker-compose --env-file .env up --build -d
```

- Ver logs del servicio de la app:

```bash
docker-compose logs -f app
```

- Ver estado de contenedores:

```bash
docker-compose ps
```

- Revisar Redis (si tienes `redis-cli`):

```bash
redis-cli -h 127.0.0.1 -p 6379 ping
```

### Notas de despliegue / producción

- En producción, establece `DB_SYNC=false` y aplica migraciones controladas en vez de sincronizar automáticamente.
- No expongas `API_KEY`, `DB_PASSWORD`, `OPENAI_API_KEY` ni `SMTP_PASS` en repositorios; usa secret managers.
- Para alta disponibilidad de colas, usa un Redis gestionado y configura persistencia y backups.


## 📄 Licencia

Este proyecto es parte de una prueba técnica y es de uso privado.

## 👤 Autor

Desarrollado como parte de la prueba técnica Contactship Mini.

---

**Nota:** Asegúrate de configurar correctamente todas las variables de entorno antes de ejecutar el proyecto en producción.
