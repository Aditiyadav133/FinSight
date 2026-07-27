# API Guide

Base URL: `http://localhost:8080/api/v1`

Authenticated calls require:

```http
Authorization: Bearer <access-token>
Content-Type: application/json
```

## Authentication

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/auth/register` | Register and receive JWT |
| POST | `/auth/login` | Authenticate and receive JWT |
| GET | `/auth/me` | Current safe user profile |

### Login request

```json
{
  "email": "developer@finsight.test",
  "password": "LocalUser@123"
}
```

## Profile

| Method | Endpoint |
| --- | --- |
| GET | `/profile` |
| PUT | `/profile` |
| PUT | `/profile/password` |

## Accounts

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/accounts` | Create |
| GET | `/accounts` | List owned accounts |
| GET | `/accounts/{id}` | Get owned account |
| PUT | `/accounts/{id}` | Update metadata |
| DELETE | `/accounts/{id}` | Deactivate |
| GET | `/accounts/summary` | Combined active balance |

## Categories

| Method | Endpoint |
| --- | --- |
| GET | `/categories` |
| POST | `/categories` |
| PUT | `/categories/{id}` |
| DELETE | `/categories/{id}` |

System categories can be read but not modified.

## Transactions

| Method | Endpoint |
| --- | --- |
| POST | `/transactions` |
| GET | `/transactions` |
| GET | `/transactions/{id}` |
| PUT | `/transactions/{id}` |
| DELETE | `/transactions/{id}` |
| GET | `/transactions/export` |

List/export filters:

- `from`, `to`
- `type`
- `accountId`, `categoryId`
- `minAmount`, `maxAmount`
- `keyword`
- `sort=transactionDate|amount|createdAt`
- `direction=asc|desc`
- `page`, `size`

### Transaction request

```json
{
  "type": "EXPENSE",
  "amount": 850.00,
  "transactionDate": "2026-07-26",
  "description": "Fuel refill",
  "merchant": "Indian Oil",
  "notes": "Work commute",
  "accountId": 1,
  "categoryId": 4
}
```

## Budgets

| Method | Endpoint |
| --- | --- |
| POST | `/budgets` |
| GET | `/budgets?month=7&year=2026` |
| PUT | `/budgets/{id}` |
| DELETE | `/budgets/{id}` |

Responses include actual spent amount, remaining amount, percentage, and overspending status.

## Recurring transactions

| Method | Endpoint |
| --- | --- |
| POST | `/recurring` |
| GET | `/recurring` |
| PUT | `/recurring/{id}` |
| POST | `/recurring/{id}/toggle` |
| DELETE | `/recurring/{id}` |
| POST | `/recurring/process-due` |

`/process-due` is ADMIN-only. Normal automatic processing runs daily.

## Savings goals

| Method | Endpoint |
| --- | --- |
| POST | `/savings-goals` |
| GET | `/savings-goals` |
| PUT | `/savings-goals/{id}` |
| POST | `/savings-goals/{id}/contributions` |
| POST | `/savings-goals/{id}/archive` |

## Dashboard and reports

| Method | Endpoint |
| --- | --- |
| GET | `/dashboard?month=7&year=2026` |
| GET | `/reports/summary?from=2026-01-01&to=2026-07-26` |

## Admin

All endpoints require `ROLE_ADMIN`.

| Method | Endpoint |
| --- | --- |
| GET | `/admin/stats` |
| GET | `/admin/users?page=0&size=20` |
| POST | `/admin/users/{id}/toggle-status` |
| GET | `/admin/audit?page=0&size=20` |

## Error response

```json
{
  "timestamp": "2026-07-26T12:00:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Insufficient account balance",
  "path": "/api/v1/transactions",
  "fieldErrors": {}
}
```
