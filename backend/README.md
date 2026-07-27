# FinSight API

The FinSight API is a Java 21 Spring Boot service with MySQL persistence and Flyway-managed schema evolution.

## Required production variables

```text
SPRING_PROFILES_ACTIVE=prod
DB_URL=jdbc:mysql://<host>:3306/<database>?useSSL=true&serverTimezone=UTC
DB_USERNAME=<database-user>
DB_PASSWORD=<database-password>
JWT_SECRET=<random-secret-at-least-32-characters>
CORS_ALLOWED_ORIGINS=https://<frontend-domain>
```

Optional variables:

```text
SERVER_PORT=8080
JWT_EXPIRATION_MS=3600000
DB_MAX_POOL_SIZE=10
DB_MIN_IDLE=2
SPRINGDOC_ENABLED=false
```

## Build

```bash
mvn clean package
```

## Run

```bash
java -jar target/finsight-backend-1.0.0.jar
```

Health endpoint:

```text
GET /actuator/health
```

Flyway applies pending migrations before JPA starts. Never edit an already-applied migration; add a new versioned migration.

