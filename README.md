# Auth App

A sign-up / sign-in module built with NestJS + MongoDB (backend) and Next.js + TypeScript (frontend).

## Stack

- **Backend**: NestJS, Mongoose/MongoDB, Passport JWT, bcrypt, Swagger
- **Frontend**: Next.js 15 (App Router), TypeScript, Redux Toolkit, Tailwind CSS, Axios
- **Auth**: JWT issued on sign-up/sign-in, stored in an **httpOnly cookie** (not localStorage) so it isn't readable by JavaScript; the frontend calls `GET /auth/me` to resolve session state on load.

## Project structure

```
apps/
├── backend/    # NestJS API (users + auth modules)
└── frontend/   # Next.js app (signup, signin, welcome pages)
```

## Setup

### Prerequisites

- Node.js 18+
- MongoDB 7+ (local, or via Docker)

### Environment variables

```bash
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env.local
```

Backend (`apps/backend/.env`):

| Variable          | Purpose                                    | Default (local)                          |
| ----------------- | ------------------------------------------- | ----------------------------------------- |
| `NODE_ENV`        | environment mode                            | `development`                             |
| `PORT`            | backend port                                | `3001`                                    |
| `MONGODB_URI`     | MongoDB connection string                   | `mongodb://localhost:27017/auth-app`      |
| `FRONTEND_ORIGIN` | allowed CORS origin (credentialed requests) | `http://localhost:3000`                   |
| `JWT_SECRET`      | JWT signing secret — **change in prod**     | —                                          |
| `JWT_EXPIRES_IN`  | JWT/cookie lifetime                         | `1d`                                       |
| `BCRYPT_SALT_ROUNDS` (optional) | bcrypt cost factor            | `10`                                       |
| `AUTH_COOKIE_NAME` (optional)   | session cookie name            | `access_token`                             |
| `COOKIE_SAME_SITE` (optional)   | cookie `SameSite` policy       | `lax`                                      |

Frontend (`apps/frontend/.env.local`):

| Variable              | Purpose             | Default                          |
| --------------------- | ------------------- | --------------------------------- |
| `NEXT_PUBLIC_API_URL` | backend API base URL | `http://localhost:3001/api/v1`   |

### Run with Docker

```bash
npm run docker:up
```

Frontend: http://localhost:3000 · Backend: http://localhost:3001/api/v1 · Swagger: http://localhost:3001/api/docs

### Run locally

```bash
npm install
npm -w apps/backend run start:dev    # terminal 1 (requires a running MongoDB)
npm -w apps/frontend run dev         # terminal 2
```

## Testing

```bash
npm -w apps/backend run test        # unit tests
npm -w apps/backend run test:e2e    # e2e tests (requires a running MongoDB)
npm -w apps/frontend run test       # unit tests (Jest + React Testing Library)
npm -w apps/frontend run test:coverage
```

## API

All responses are wrapped as `{ success, data, timestamp }`; errors as `{ success: false, statusCode, message, path, timestamp }`.

| Method | Path             | Auth      | Description                          |
| ------ | ---------------- | --------- | ------------------------------------ |
| POST   | `/auth/signup`   | —         | Create an account, sets session cookie |
| POST   | `/auth/signin`   | —         | Sign in, sets session cookie          |
| POST   | `/auth/logout`   | —         | Clears the session cookie             |
| GET    | `/auth/me`       | protected | Returns the current user              |

Field rules (enforced on both frontend and backend):

- **Email**: valid email format
- **Name**: minimum 3 characters
- **Password**: minimum 8 characters, at least one letter, one number, one special character

Requests are rate limited (a lenient API-wide default plus a stricter per-IP limit on `/auth/signup` and `/auth/signin`); exceeding a limit returns `429`. Limits are configurable via the `THROTTLE_*` / `AUTH_THROTTLE_*` env vars.

See `AI.md` for notes on how AI assistance was used to build this.
