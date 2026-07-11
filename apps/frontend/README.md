# Frontend

Next.js + TypeScript app for the auth module. See the [root README](../../README.md) for full setup instructions.

## Commands

```bash
npm run dev      # dev server (Turbopack)
npm run build
npm run lint
npm run test          # Jest + React Testing Library
npm run test:watch
npm run test:coverage
```

## Structure

```
src/
├── app/
│   ├── signup/       # sign-up page
│   ├── signin/        # sign-in page
│   └── page.tsx        # welcome page (protected, redirects to /signin if not authenticated)
└── lib/
    ├── components/     # atomic-design components (atoms/molecules/templates)
    ├── redux/          # authSlice + store
    ├── services/       # authService (axios, withCredentials for the session cookie)
    └── types/          # shared TS types
```
