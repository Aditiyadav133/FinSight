# FinSight

FinSight is a secure personal finance platform for managing accounts, transactions, category budgets, recurring activity, savings goals and financial reports from one workspace.

The repository contains a React web application and a Spring Boot API backed by MySQL.

## Product capabilities

- Secure registration, sign-in, session expiry and role-based access
- Account balances protected by transactional updates and row-level locking
- Income and expense tracking with search, filters, pagination and CSV export
- Category budgets calculated from recorded spending
- Recurring transaction processing with idempotency protection
- Savings goals, contributions and completion tracking
- Dashboard analytics, cash-flow trends and financial signals
- Live notification center for budget, goal and recurring-payment alerts
- Profile, password and currency preferences
- Administrative user controls and audit visibility
- Responsive design, dark mode and accessible interaction states

## Technology

| Layer | Technology |
| --- | --- |
| Web application | React 19, Vite 8, JavaScript, Lucide icons |
| API | Java 21, Spring Boot 3.5, Spring Security, Spring Data JPA |
| Database | MySQL 8, Flyway migrations |
| Authentication | BCrypt and HMAC-signed JWT access tokens |
| API reference | OpenAPI and Swagger UI in development |
| Operations | Spring Boot Actuator health endpoint |

## Repository structure

```text
.
├── backend/
│   ├── pom.xml
│   └── src/main/
├── frontend/
│   ├── package.json
│   ├── vercel.json
│   └── src/
└── docs/
    ├── API_GUIDE.md
    ├── ARCHITECTURE.md
    ├── DATABASE_DESIGN.md
    ├── DEPLOYMENT.md
    ├── OPERATIONS.md
    ├── ROADMAP.md
    └── SECURITY.md
```

## Local requirements

- Java 21 or newer
- Maven 3.9+
- MySQL 8+
- Node.js 22+
- npm 10+

## Local database

```sql
CREATE DATABASE finsight
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

Flyway applies the complete database history, including operational indexes and financial integrity constraints, when the backend starts.

## Run the backend

### Windows Command Prompt

```cmd
cd backend
set "DB_URL=jdbc:mysql://localhost:3306/finsight?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
set "DB_USERNAME=root"
set "DB_PASSWORD=your_mysql_password"
set "JWT_SECRET=replace-with-a-random-secret-of-at-least-32-characters"
set "CORS_ALLOWED_ORIGINS=http://localhost:5173"
set "SPRING_PROFILES_ACTIVE=dev"
mvn spring-boot:run
```

### macOS or Linux

```bash
cd backend
export DB_URL='jdbc:mysql://localhost:3306/finsight?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC'
export DB_USERNAME='root'
export DB_PASSWORD='your_mysql_password'
export JWT_SECRET='replace-with-a-random-secret-of-at-least-32-characters'
export CORS_ALLOWED_ORIGINS='http://localhost:5173'
export SPRING_PROFILES_ACTIVE='dev'
mvn spring-boot:run
```

Development endpoints:

- API: `http://localhost:8080/api/v1`
- Health: `http://localhost:8080/actuator/health`
- Swagger: `http://localhost:8080/swagger-ui.html`

The development profile creates local seed accounts:

| Role | Email | Password |
| --- | --- | --- |
| User | `developer@finsight.test` | `LocalUser@123` |
| Admin | `admin@finsight.test` | `LocalAdmin@123` |

Seed data is disabled when `SPRING_PROFILES_ACTIVE=prod`.

## Run the frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

On Windows Command Prompt:

```cmd
cd frontend
copy .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

## Build verification

```bash
cd backend
mvn clean package
```

```bash
cd frontend
npm ci
npm run build
```

## Deployment

Deploy the Vite frontend to Vercel with `frontend` as the project root. Deploy the Spring Boot API to a Java-capable service and connect it to managed MySQL. Vercel does not run this long-lived Java API.

Follow [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the exact environment variables and release order.

## Security

Secrets are never committed. Production startup requires database credentials, an explicit CORS allow-list and a strong JWT signing secret. Read [docs/SECURITY.md](docs/SECURITY.md) before exposing the API publicly.
