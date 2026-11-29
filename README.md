# Expense Tracker

[![CI](https://github.com/Paulzzrx/expense-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/Paulzzrx/expense-tracker/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

A full-stack personal finance app to register expenses, organize them in categories and see where the money goes with monthly and yearly charts.

Built with **React + Vite** on the frontend and **Express + TypeScript + SQLite** on the backend. No external services or API keys needed: clone, install and run.

## Screenshots

| Dashboard | Categories |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Categories](docs/screenshots/categories.png) |

| Login | Mobile |
| --- | --- |
| ![Login](docs/screenshots/login.png) | <img src="docs/screenshots/dashboard-mobile.png" alt="Mobile dashboard" width="260" /> |

## Features

- Register and login with **JWT** authentication and passwords hashed with **bcrypt**
- Categories CRUD, each with its own color (new users get 4 default categories)
- Expenses CRUD with amount, description, date and category
- Expense list with **filters** (month, category) and **pagination**
- Dashboard with summary cards, a **pie chart** by category and a **bar chart** by month
- Input validation with **zod** and a consistent error format
- Each user only sees their own data
- Security basics: helmet, CORS, rate limit on login/register
- Responsive layout (desktop and mobile)

## Tech stack

| Backend | Frontend |
| --- | --- |
| Node.js 24+, Express 5, TypeScript | React 19, Vite |
| SQLite (built-in `node:sqlite`, plain SQL) | React Router |
| bcrypt, jsonwebtoken | axios (with token interceptor) |
| zod (validation) | recharts (charts) |
| helmet, cors, express-rate-limit, dotenv | react-toastify, react-icons |
| Vitest + Supertest (tests) | Plain CSS |

## How to run

Requirements: **Node.js 24 or newer** (the backend uses the built-in `node:sqlite` module).

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # then put a long random value in JWT_SECRET
npm run seed              # creates the database and a demo user with sample data
npm run dev               # API on http://localhost:3333
```

If `JWT_SECRET` is missing in development, the API creates a temporary random secret and prints a warning (tokens stop working after a restart). In production it refuses to start.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev               # app on http://localhost:5173
```

The Vite dev server forwards `/api` requests to the backend, so no extra config is needed.

### Demo user

| Email | Password |
| --- | --- |
| `demo@example.com` | `demo12345` |

> This password is for the local demo only. It is created by `npm run seed` and should never be used for a real account.

### Other scripts

| Folder | Command | What it does |
| --- | --- | --- |
| backend | `npm test` | Runs the API tests (in-memory database) |
| backend | `npm run build` / `npm start` | Compiles TypeScript to `dist/` and runs it |
| backend | `npm run migrate` | Creates the tables (safe to run many times) |
| frontend | `npm run build` | Production build in `dist/` |

## API endpoints

All routes except `/health`, `/api/auth/register` and `/api/auth/login` need the header `Authorization: Bearer <token>`.

| Method | Route | Description |
| --- | --- | --- |
| GET | `/health` | Health check |
| POST | `/api/auth/register` | Create account `{ name, email, password }` |
| POST | `/api/auth/login` | Login `{ email, password }` and get a token |
| GET | `/api/auth/me` | Logged user data |
| GET | `/api/categories` | List categories (with expense count) |
| POST | `/api/categories` | Create category `{ name, color }` |
| PUT | `/api/categories/:id` | Update category |
| DELETE | `/api/categories/:id` | Delete category (blocked if it has expenses) |
| GET | `/api/expenses?month=2026-11&categoryId=1&page=1&limit=10` | List expenses with filters and pagination |
| GET | `/api/expenses/:id` | Get one expense |
| POST | `/api/expenses` | Create expense `{ amount, description, date, categoryId }` |
| PUT | `/api/expenses/:id` | Update expense |
| DELETE | `/api/expenses/:id` | Delete expense |
| GET | `/api/summary/month?month=2026-11` | Total and totals per category for a month |
| GET | `/api/summary/year?year=2026` | Totals per month for a year (always 12 months) |

Errors always have the same shape:

```json
{
  "error": {
    "message": "Validation failed",
    "details": [{ "field": "amount", "message": "Amount must be greater than 0" }]
  }
}
```

## Folder structure

```
expense-tracker/
├── backend/
│   ├── src/
│   │   ├── config/        # environment variables
│   │   ├── controllers/   # read the request, call the service, send the response
│   │   ├── db/            # connection, schema.sql, migrate and seed scripts
│   │   ├── middlewares/   # auth (JWT) and error handling
│   │   ├── repositories/  # SQL queries
│   │   ├── routes/        # URL -> controller
│   │   ├── services/      # business rules
│   │   ├── utils/         # AppError
│   │   ├── validators/    # zod schemas
│   │   ├── app.ts         # Express app setup
│   │   └── server.ts      # starts the server
│   └── tests/             # Vitest + Supertest
├── frontend/
│   └── src/
│       ├── api/           # axios instance and API calls
│       ├── components/    # charts, table, modal, layout...
│       ├── context/       # AuthContext (logged user)
│       ├── pages/         # Login, Register, Dashboard, Categories
│       ├── styles/        # plain CSS files
│       └── utils/         # formatting helpers
└── docs/screenshots/
```

## What I learned

- How to split an Express API into **routes, controllers, services and repositories**, so each file has one job
- How **JWT** authentication works from the login form to the protected route
- Why money is stored as **integer cents** in the database instead of floating point numbers
- Writing **SQL** with `GROUP BY` to build the data for charts, and pagination with `LIMIT` / `OFFSET`
- Validating input with **zod** and returning errors in one consistent format
- Testing an API with **Supertest** using an in-memory SQLite database
- Managing state in React with **Context** and loading data with `useEffect`

## License

[MIT](LICENSE) © 2026 Paulo Santos
