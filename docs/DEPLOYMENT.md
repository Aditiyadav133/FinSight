# Deployment

## Supported topology

```text
Browser
  └── Vercel: React/Vite frontend
        └── HTTPS
              └── Java host: Spring Boot API
                    └── TLS
                          └── Managed MySQL
```

Vercel hosts the static React application. The Spring Boot API is a long-running Java service and must be deployed to a Java-capable platform such as Railway, Render, Fly.io, AWS or Google Cloud. MySQL must remain outside Vercel.

## Release order

1. Provision managed MySQL.
2. Deploy the Spring Boot API.
3. Verify `/actuator/health`.
4. Deploy the React frontend to Vercel.
5. Add the Vercel domain to `CORS_ALLOWED_ORIGINS`.
6. Verify registration, sign-in and an authenticated dashboard request.

## Backend environment

```text
SPRING_PROFILES_ACTIVE=prod
DB_URL=jdbc:mysql://<host>:3306/<database>?useSSL=true&serverTimezone=UTC
DB_USERNAME=<database-user>
DB_PASSWORD=<database-password>
JWT_SECRET=<cryptographically-random-secret-at-least-32-characters>
CORS_ALLOWED_ORIGINS=https://<vercel-domain>
SERVER_PORT=<platform-provided-port>
```

Optional tuning:

```text
JWT_EXPIRATION_MS=3600000
DB_MAX_POOL_SIZE=10
DB_MIN_IDLE=2
SPRINGDOC_ENABLED=false
```

Build and start commands:

```bash
mvn clean package
java -jar target/finsight-backend-1.0.0.jar
```

The included `backend/Dockerfile` is an alternative for container-based Java hosts:

```bash
docker build -t finsight-api backend
docker run --env-file backend/.env -p 8080:8080 finsight-api
```

Flyway applies `V1` through `V4` automatically. Never edit a migration that has reached a shared database.

## Vercel frontend

Import the GitHub repository into Vercel and use:

```text
Root Directory: frontend
Framework Preset: Vite
Install Command: npm ci
Build Command: npm run build
Output Directory: dist
```

Add this Vercel environment variable for Production and Preview:

```text
VITE_API_URL=https://<backend-domain>/api/v1
```

Redeploy after changing `VITE_API_URL`; Vite embeds it during the build.

## CORS finalization

After Vercel assigns a domain, update the backend:

```text
CORS_ALLOWED_ORIGINS=https://your-app.vercel.app
```

For a custom domain and preview domain:

```text
CORS_ALLOWED_ORIGINS=https://app.example.com,https://your-app.vercel.app
```

Restart the backend and verify an authenticated request from each allowed origin.

## Production database

- Use a dedicated least-privilege application user.
- Require TLS.
- Enable automated backups and point-in-time recovery when available.
- Run migrations during a controlled backend rollout.
- Verify the health endpoint before shifting traffic.

## GitHub release hygiene

Before pushing:

```bash
git status
git add .
git commit -m "Prepare FinSight release"
```

Confirm that `.env`, `.vercel`, `target`, `dist` and `node_modules` are not tracked.
