# Operations

## Health

```text
GET /actuator/health
```

The endpoint reports service and database availability without exposing internal details.

## Database migrations

- `V1__create_schema.sql`: initial relational model
- `V2__align_currency_columns.sql`: Hibernate-compatible currency types
- `V3__add_operational_indexes.sql`: production query indexes

Flyway records migration checksums in `flyway_schema_history`. Never modify an applied migration.

## Backups

- Enable automated managed-MySQL backups.
- Test restoration regularly.
- Retain a backup before schema changes.
- Keep production data out of development environments.

## Secret rotation

Changing `JWT_SECRET` invalidates every active token. Rotate it during a controlled maintenance window and require users to sign in again.

Database credential rotation requires updating the hosting secret and restarting the API.

## Release verification

1. Health endpoint returns `UP`.
2. Registration and sign-in succeed.
3. Dashboard loads authenticated data.
4. Transaction creation changes the selected balance exactly once.
5. Editing reverses the old balance effect before applying the new one.
6. Deleting restores the previous balance.
7. Notifications open and route to the relevant financial section.
8. CSV export downloads successfully.
9. Normal users cannot access administrative endpoints.
10. CORS rejects an unapproved origin.

