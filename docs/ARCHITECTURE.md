# FinSight Architecture

## System shape

FinSight is a modular monolith with two separately runnable applications:

```text
Browser
  │  HTTPS/JSON + Bearer JWT
  ▼
React SPA
  │  /api/v1/*
  ▼
Spring Boot
  ├── Security filter chain
  ├── Controllers and validated DTOs
  ├── Transactional services
  ├── Spring Data repositories
  └── Scheduled recurring processor
       │
       ▼
     MySQL 8
```

The modular monolith keeps cross-domain financial operations transactionally consistent while preserving clear module boundaries.

## Backend modules

| Module | Responsibility |
| --- | --- |
| `auth` | Registration, login, token response |
| `security` | JWT generation/validation, CORS, authorization, current principal |
| `user` | Profile and password management |
| `account` | User accounts and balances |
| `category` | System and custom transaction categories |
| `transaction` | Financial entries, filters, CSV export, balance consistency |
| `budget` | Monthly category limits and utilization |
| `recurring` | Schedules, unique occurrences, automatic processing |
| `savingsgoal` | Goal lifecycle and contributions |
| `dashboard` | Aggregations, reports, and financial signals |
| `admin` | Aggregate statistics and user status control |
| `audit` | Important action records |
| `exception` | Consistent HTTP errors |
| `common` | Shared enums, base entity, DTOs, and mapping |

## Request flow

1. React sends a JSON request through `frontend/src/lib/api.js`.
2. The client attaches the JWT from session storage.
3. `JwtAuthenticationFilter` validates the signature, expiry, subject, and user status.
4. Spring Security rejects unauthorized roles before controller execution.
5. A controller converts JSON into a validated request record.
6. A service performs ownership checks and business rules inside a transaction.
7. A repository reads or writes JPA entities.
8. A mapper returns a response DTO rather than exposing an entity.
9. Global exception handling produces a consistent error shape.

## Authentication flow

### Registration

1. Validate name, email, and password strength.
2. Normalize the email to lowercase.
3. Reject duplicates.
4. Hash the password with BCrypt.
5. Store an active `USER`.
6. Return a signed access token and safe user DTO.

### Login

1. `AuthenticationManager` loads the user through `UserDetailsService`.
2. BCrypt verifies the submitted password.
3. Disabled users are rejected.
4. `JwtService` issues a one-hour token.
5. React stores the token for the current tab.

### Protected request

The filter extracts `Authorization: Bearer <token>`, validates it, loads the current user, and creates an authenticated `SecurityContext`. Controllers never accept a user ID from the client for ownership decisions.

## Balance consistency

Account balance is materialized for fast reads. `TransactionService` is the single writer for transaction-driven balance changes.

### Create

- `INCOME`: `balance = balance + amount`
- `EXPENSE`: reject if `amount > balance`; otherwise `balance = balance - amount`

### Edit

1. Reverse the old transaction against its old account.
2. Validate the new account, category, type, and amount.
3. Apply the new transaction impact.
4. Save both account changes and the transaction in one database transaction.

### Delete

Reverse the transaction impact and delete the row in the same transaction.

Any exception rolls back every change, so the transaction and balance cannot partially update.

## Ownership model

All user-owned repositories and services resolve resources with the authenticated user ID:

```java
repository.findByIdAndUserId(resourceId, currentUser.id())
```

Categories are the exception because system categories have no user. The service permits a category only when it is active and either:

- `systemCategory == true`, or
- `category.user.id == currentUser.id`.

## Recurring idempotency

`recurring_executions` stores each scheduled occurrence. A database unique constraint on:

```text
(recurring_transaction_id, scheduled_date)
```

prevents the same occurrence from producing two transactions. The scheduler advances `nextExecutionDate` only after processing due occurrences.

## Dashboard aggregation

The dashboard service runs bounded aggregate queries:

- income and expense totals for the selected month
- previous-month totals for percentage comparison
- grouped expense totals by category
- grouped monthly cash flow for six months
- current budget utilization
- recent and largest transactions
- active goal progress

The frontend receives one optimized dashboard response rather than making a request for each card.

## Financial signals

The module is deterministic. It calculates:

- savings rate
- total expense direction versus last month
- budgets at or over 80%
- concentration of the top three categories

The rules are deterministic, auditable and derived directly from the user’s financial activity.

## Frontend structure

| Path | Responsibility |
| --- | --- |
| `src/finsight-app.jsx` | Hash routing and role-aware page selection |
| `src/state/auth-context.jsx` | Current user, login, registration, logout |
| `src/state/toast-context.jsx` | Global user feedback |
| `src/lib/api.js` | Central request handling and token attachment |
| `src/components/` | Shell, tables, forms, charts, reusable UI states |
| `src/pages/` | Product screens and page-specific API orchestration |
| `src/globals.css` | Design tokens, responsive system, dark mode |

Business invariants remain in Java services. React owns display state, form state, filters, navigation, and user feedback.
