# FinSight Web

The FinSight web application is built with React, Vite and JavaScript.

## Development

```bash
cp .env.example .env
npm install
npm run dev
```

```text
VITE_API_URL=http://localhost:8080/api/v1
```

## Production build

```bash
npm ci
npm run build
```

The static output is written to `dist`.

## Vercel

Import the repository and configure:

```text
Root Directory: frontend
Framework Preset: Vite
Build Command: npm run build
Output Directory: dist
```

Set `VITE_API_URL` to the public HTTPS URL of the deployed Spring Boot API, including `/api/v1`.

