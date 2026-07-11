# Backend

NestJS + MongoDB API for the auth module. See the [root README](../../README.md) for full setup instructions.

## Commands

```bash
npm run start:dev    # watch mode
npm run build
npm run test         # unit tests
npm run test:e2e     # e2e tests (requires a running MongoDB)
npm run lint
```

## Structure

```
src/
├── auth/       # sign-up/sign-in/logout/me, JWT strategy & guard
├── users/      # User schema + repository
├── health/     # health check
└── common/     # global filters, interceptors, base repository
```

Swagger UI: http://localhost:3001/api/docs
