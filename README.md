# EMPLE Frontend

Next.js application for [emple.in](https://emple.in). The application is in `EmpleFrontend/`.

```bash
cd EmpleFrontend
npm ci
cp .env.example .env.local
npm run dev
```

Tests: `npx tsc --noEmit -p .`, `npx vitest run`, `npm run build`.

Architecture, environment, deployment and rollback are documented in the README of the
[backend repository](https://github.com/Binary-keeda-new/BK-Backend) (private).
