# Database Design

## Design goals

- Normalize user-owned data.
- Preserve historical meaning.
- Use decimal money types.
- Enforce critical uniqueness in MySQL as well as Java.
- Support common dashboard and transaction filters.

## Entity relationships

```text
User 1 ── * Account
User 1 ── * Custom Category
User 1 ── * Transaction
Account 1 ── * Transaction
Category 1 ── * Transaction
User 1 ── * Budget * ── 1 Category
User 1 ── * RecurringTransaction
RecurringTransaction 1 ── * RecurringExecution
RecurringTransaction 1 ── * Transaction
User 1 ── * SavingsGoal
User 1 ── * AuditLog
```

## Tables

### `users`

Stores normalized identity, BCrypt hash, role, status, currency preference, and timestamps. Email is unique.

### `accounts`

Stores opening and current balances. `current_balance` is materialized and updated transactionally for fast dashboard reads.

### `categories`

System rows have `system_category = true` and `user_id = null`. Custom categories belong to one user.

### `transactions`

Stores positive `DECIMAL(19,2)` amounts. Direction comes from `type`. It references the user, account, category, and optional recurring schedule.

Important indexes:

- `(user_id, transaction_date)`
- `(user_id, type, account_id, category_id)`
- account activity by `(user_id, active)`
- category availability by `(user_id, active)`
- budget periods by `(user_id, year_number, month_number)`
- goal deadlines by `(user_id, status, target_date)`
- recurring work by `(active, next_execution_date)`

### `budgets`

The unique key `(user_id, category_id, month_number, year_number)` prevents duplicate monthly category budgets.

### `recurring_transactions`

Stores the schedule definition and the next due date. `active` supports pause/resume without erasing history.

### `recurring_executions`

Acts as an idempotency ledger. The unique occurrence constraint prevents duplicate transactions.

### `savings_goals`

Stores target, contributed amount, target date, and lifecycle status.

### `audit_logs`

Stores concise event metadata. It does not store passwords, tokens, or complete private transaction payloads.

## Why `BigDecimal` and `DECIMAL`

Binary floating-point cannot represent many decimal fractions exactly. A financial application must not let rounding drift accumulate across balance changes. Java uses `BigDecimal`; MySQL uses `DECIMAL(19,2)`.

## Deletion strategy

- Transactions may be deleted because their account effect is reversed atomically.
- Referenced accounts and categories are deactivated.
- Recurring schedules are deactivated.
- Savings goals are archived.
- Users are disabled by admins.

This avoids foreign-key breakage and keeps historical data explainable.

## Migration strategy

The committed migration history is:

| Version | Purpose |
| --- | --- |
| `V1__create_schema.sql` | Creates the relational model, constraints and system categories |
| `V2__align_currency_columns.sql` | Aligns ISO currency fields with Hibernate validation |
| `V3__add_operational_indexes.sql` | Adds indexes for common user, period, status and due-date queries |
| `V4__add_financial_constraints.sql` | Enforces non-negative balances, positive amounts, valid periods and valid date ranges |

Once a migration has run in a shared database, do not edit it. Add a new versioned migration for every later schema change.
