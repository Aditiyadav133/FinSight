# Security

## Implemented controls

- BCrypt password hashing
- Short-lived HMAC-signed JWT access tokens
- Stateless Spring Security filter chain
- Backend-enforced role and resource ownership checks
- Disabled-user rejection
- Bean Validation on request DTOs
- Parameterized persistence queries
- Generic authentication failures
- Safe response DTOs that exclude password hashes
- Environment-driven secrets and CORS allow-list
- Bounded request size and pagination controls
- Pessimistic account-row locking for balance mutations
- Audit records without tokens, credentials or full private payloads
- Production profiles with Swagger disabled by default

## Token handling

The web client stores its access token in `sessionStorage`. The token survives a refresh in the current tab and is removed with the tab session.

JavaScript can read session storage, so the application must maintain a strict XSS posture. A future cookie-based session design should use `HttpOnly`, `Secure` and `SameSite` controls together with CSRF protection and refresh-token rotation.

## Authorization boundary

Frontend navigation is role-aware, but it is not an authorization control. Spring Security protects administrative endpoints, and domain services verify ownership using the authenticated principal. Clients never submit an owner user ID.

## Production secrets

Production requires:

- `JWT_SECRET`
- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`
- `CORS_ALLOWED_ORIGINS`

Use platform secret storage. Never commit `.env`, credentials, tokens or a production database URL.

## CORS

Use an explicit comma-separated list of HTTPS frontend origins. Do not combine a wildcard origin with credentialed requests.

## Remaining hardening work

- Refresh-token rotation and token revocation
- Email verification and password recovery
- Authentication throttling and account lockout
- Multi-factor authentication
- Content Security Policy at the hosting edge
- Field-level encryption for selected sensitive data

