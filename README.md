# Zoho Creator -> PostgreSQL Migration Service

## Objective

This project is used to:

- Fetch historical data from Zoho Creator
- Store data in PostgreSQL
- Perform delta synchronization using Modified_Time
- Automatically refresh Zoho OAuth tokens
- Trigger migrations manually via Swagger/Postman
- Schedule migrations using Cron Jobs

---

# Tech Stack

- NestJS
- PostgreSQL
- Zoho Creator API
- Swagger
- Cron Jobs
- Axios

---

# Create Project

```bash
nest new zoho-migration
```

Choose:

```text
npm
```

---

# Install Dependencies

```bash
npm install axios
npm install pg
npm install dotenv

npm install @nestjs/config
npm install @nestjs/schedule

npm install @nestjs/swagger
npm install swagger-ui-express
```

---

# Project Structure

```text
src/
│
├── database/
│   ├── database.module.ts
│   └── postgres.service.ts
│
├── zoho/
│   ├── zoho.module.ts
│   ├── zoho-auth.service.ts
│   └── zoho-api.service.ts
│
├── migration/
│   ├── migration.module.ts
│   ├── migration.controller.ts
│   ├── migration.service.ts
│   └── migration.scheduler.ts
│
├── app.module.ts
└── main.ts
```

---

# Environment Variables

Create a `.env` file in project root.

```env
# Zoho

ZOHO_CLIENT_ID=
ZOHO_CLIENT_SECRET=
ZOHO_REFRESH_TOKEN=

ZOHO_CREATOR_URL=
ZOHO_OWNER_NAME=
ZOHO_APP_NAME=

# PostgreSQL

POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=zoho_migration
POSTGRES_USER=postgres
POSTGRES_PASSWORD=
```

---

# Enable ConfigModule

app.module.ts

```ts
ConfigModule.forRoot({
  isGlobal: true,
});
```

---

# PostgreSQL Setup

Create database:

```sql
CREATE DATABASE zoho_migration;
```

---

# Migration Metadata Table

Stores last synchronization time.

```sql
CREATE TABLE migration_metadata (
    table_name VARCHAR(100) PRIMARY KEY,
    last_sync TIMESTAMP
);
```

Example:

```sql
INSERT INTO migration_metadata
(
    table_name,
    last_sync
)
VALUES
(
    'customers',
    '2024-01-01 00:00:00'
);
```

---

# Customer Table

Initial version:

```sql
CREATE TABLE customers (
    id BIGINT PRIMARY KEY,
    data JSONB
);
```

---

# Zoho Authentication

Uses Refresh Token flow.

Endpoint:

```text
https://accounts.zoho.in/oauth/v2/token
```

Required:

- client_id
- client_secret
- refresh_token

Generated token should be stored in memory.

---

# Token Refresh Strategy

Refresh every 50 minutes.

```ts
@Cron('0 */50 * * * *')
```

Flow:

```text
Refresh Token
      ↓
Store Access Token
      ↓
Use For API Calls
```

---

# Historical Migration Flow

```text
Zoho Creator
      ↓
Fetch All Records
      ↓
PostgreSQL
      ↓
Store Data
```

Manual Trigger:

```http
POST /migration/historical
```

---

# Delta Migration Flow

```text
Read Last Sync Time
          ↓
Modified_Time > Last Sync
          ↓
Fetch Records
          ↓
UPSERT PostgreSQL
          ↓
Update Last Sync Time
```

Manual Trigger:

```http
POST /migration/delta
```

Cron:

```ts
@Cron('0 */15 * * * *')
```

Runs every 15 minutes.

---

# Swagger Setup

Install:

```bash
npm install @nestjs/swagger swagger-ui-express
```

main.ts

```ts
const config = new DocumentBuilder()
  .setTitle('Zoho Migration API')
  .setDescription('Zoho Creator Migration')
  .setVersion('1.0')
  .build();

const document = SwaggerModule.createDocument(app, config);

SwaggerModule.setup('swagger', app, document);
```

Access:

```text
http://localhost:3000/swagger
```

---

# API Endpoints

## Health Check

```http
GET /migration/health
```

Response:

```json
{
  "status": "UP"
}
```

---

## Refresh Token

```http
POST /migration/token/refresh
```

---

## Historical Migration

```http
POST /migration/historical
```

---

## Delta Migration

```http
POST /migration/delta
```

---

## Specific Report

```http
POST /migration/report/:reportName
```

Example:

```http
POST /migration/report/All_Customers
```

---

# Run Application

Development:

```bash
npm run start:dev
```

Production:

```bash
npm run build
npm run start:prod
```

---

# Verification Checklist

- [ ] PostgreSQL running
- [ ] Database created
- [ ] migration_metadata table created
- [ ] .env configured
- [ ] Zoho refresh token generated
- [ ] Swagger accessible
- [ ] Token refresh working
- [ ] Historical migration tested
- [ ] Delta migration tested
- [ ] Cron jobs running

---

# Future Enhancements

- Bulk insert for performance
- Retry mechanism on API failures
- Logging module
- Multiple report migration support
- Docker support
- Migration dashboard
- Kafka/RabbitMQ integration
- Monitoring and alerts
- CI/CD pipeline
