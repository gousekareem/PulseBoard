# ◉ PulseBoard

<div align="center">

### Service Health & Incident Management Platform

**Know your services. Track every incident. Stay ahead of downtime.**

A full-stack MERN application that helps engineering teams monitor service health, manage incidents, collaborate through incident timelines, and understand system reliability through meaningful metrics.

<br/>

[![CI](https://github.com/gousekareem/PulseBoard/actions/workflows/ci.yml/badge.svg)](https://github.com/gousekareem/PulseBoard/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Powered-646CFF?logo=vite&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-62%20Passing-success)
![License](https://img.shields.io/badge/Project-Technical%20Assessment-blue)

<br/>

**[Features](#-features)** · **[Screenshots](#-application-preview)** · **[Architecture](#-architecture)** · **[Installation](#-getting-started)** · **[Testing](#-testing--quality-assurance)**

</div>

---

## 📌 Overview

Engineering teams need a reliable way to understand what is running, what is failing, and what needs attention.

**PulseBoard** brings service monitoring and incident management into one centralized dashboard.

Users can register services across multiple environments, create incidents with different severity levels, track their progress through a structured lifecycle, and maintain a chronological record of incident updates.

The dashboard brings the important operational information together, including service health, incident severity, uptime, and Mean Time to Resolution (MTTR).

### Why PulseBoard?

- **Centralized visibility:** Understand service health from one dashboard.
- **Structured incident management:** Track incidents from opening through resolution.
- **Automatic status synchronization:** Service health reflects its active incidents.
- **Actionable metrics:** Understand uptime and incident-resolution performance.
- **Secure collaboration:** Role-based permissions protect sensitive operations.

---

## ✨ Features

### 📊 Operational Dashboard
- Overall service-health status banner.
- Open incidents grouped by severity.
- Incidents-per-day trend visualization.
- Mean Time to Resolution (MTTR).
- Per-service uptime percentages.
- Automatic merging of overlapping downtime intervals.

### 🛠️ Service Management
- Create, edit, view, and delete services.
- Support for Production, Staging, and Development environments.
- Track service states: Operational, Degraded, and Outage.
- Enforce unique service names within each environment.
- Apply ownership and administrator permissions.

### 🚨 Incident Management
- Create incidents with SEV1, SEV2, and SEV3 severity levels.
- Assign incidents to team members.
- Track the incident lifecycle:

  `Open → Investigating → Identified → Resolved`

- Reopen resolved incidents.
- Change incident severity.
- Add chronological incident timeline updates.
- Automatically synchronize service status when incidents change.

### 🔐 Authentication & Authorization
- User registration, login, and logout.
- JWT-based authentication using HTTP-only cookies.
- Password hashing with bcrypt.
- Role-based access control:
  - **Admin:** Administrative operations and service deletion.
  - **Member:** Authorized service and incident operations.
- Ownership checks and protected API routes.

### 🔎 Search & User Experience
- Search, filtering, and pagination.
- URL-persisted incident filters.
- Debounced search inputs.
- Loading skeletons and empty states.
- Error handling with retry functionality.
- Toast notifications and confirmation dialogs.
- Responsive layouts for desktop and mobile.
- Keyboard-accessible modal interactions.
- Per-page browser titles and favicon.

---

## 🖥️ Application Preview

<div align="center">

### Dashboard

![PulseBoard Dashboard](docs/screenshots/dashboard.png)

*Centralized service health, incident metrics, and operational overview.*

### Authentication

![PulseBoard Login](docs/screenshots/login.png)

*Secure sign-in experience.*

### Registration

![PulseBoard Registration](docs/screenshots/signup.png)

*New users can create an account and join the platform.*

</div>

---

## 🧰 Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, React Router |
| State & Data | TanStack Query, Axios |
| Forms & Validation | React Hook Form, Zod |
| Styling | Tailwind CSS v4 |
| Visualization | Recharts |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs, HTTP-only cookies |
| Security | Helmet, CORS, express-rate-limit |
| Logging & API Docs | Pino, Swagger UI |
| Backend Testing | Jest, Supertest |
| Frontend Testing | Vitest, React Testing Library |
| Code Quality | ESLint |
| Deployment & Automation | Docker Compose, GitHub Actions |

---

## 🏗️ Architecture

PulseBoard follows a modular client-server architecture with a clear separation between presentation, business logic, and data access.

```text
                 ┌──────────────────────────┐
                 │       React Client       │
                 │                          │
                 │ Pages · Components       │
                 │ Hooks · Context · API    │
                 └────────────┬─────────────┘
                              │
                       REST API / JSON
                              │
                 ┌────────────▼─────────────┐
                 │      Express Server      │
                 │                          │
                 │ Routes → Validation      │
                 │ Controllers → Services   │
                 │ Middleware → Utilities   │
                 └────────────┬─────────────┘
                              │
                          Mongoose
                              │
                 ┌────────────▼─────────────┐
                 │         MongoDB          │
                 │                          │
                 │ Users · Services         │
                 │ Incidents · Timelines    │
                 └──────────────────────────┘
```

### Project Structure

```text
PulseBoard/
│
├── client/
│   ├── public/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── context/
│       ├── hooks/
│       ├── pages/
│       ├── schemas/
│       ├── utils/
│       └── test/
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── validators/
│   │   └── docs/
│   │
│   └── tests/
│       ├── unit/
│       └── integration/
│
├── docs/
│   ├── screenshots/
│   ├── TESTING.md
│   └── CODE0_LOG.md
│
├── .github/
│   └── workflows/
│
├── docker-compose.yml
├── package.json
└── README.md
```

### Engineering Decisions

- **Layered backend:** Controllers handle HTTP concerns, while business rules live in dedicated service modules.
- **Schema validation:** Zod validates request bodies, query parameters, and route parameters.
- **Centralized errors:** A shared error handler provides consistent API error responses.
- **Incident timeline:** Timeline updates are embedded in the incident document to keep the incident history together.
- **Derived service health:** Active incidents determine service status, with the most severe active incident taking precedence.
- **Reliable uptime calculations:** Overlapping incident intervals are merged to avoid double-counting downtime.

---

## 🚀 Getting Started

### Prerequisites

Install the following before running the application:

- Node.js **20.19+** (Node.js 22 LTS recommended).
- npm.
- MongoDB running locally, through Docker, or via MongoDB Atlas.

### 1. Clone the repository

```bash
git clone https://github.com/gousekareem/PulseBoard.git
cd PulseBoard
```

### 2. Install dependencies

```bash
npm run install:all
```

### 3. Configure environment variables

Create the server environment file.

**Windows PowerShell:**

```powershell
Copy-Item server/.env.example server/.env
```

**macOS / Linux:**

```bash
cp server/.env.example server/.env
```

Update `server/.env` with your configuration:

```env
MONGO_URI=mongodb://127.0.0.1:27017/pulseboard
JWT_SECRET=replace_with_a_long_random_secret
```

Use a strong, unique JWT secret and your own MongoDB connection string.

### 4. Optional: Load demo data

```bash
npm run seed
```

Demo credentials:

| Field | Value |
|---|---|
| Email | `admin@pulseboard.dev` |
| Password | `Admin1234` |

> ⚠️ **Important:** The seed script clears the database it targets before inserting demo data. Only run it against a disposable development database. Never run it against a database containing data you want to preserve.

Alternatively, start with an empty database and register through the application. The first registered account becomes an administrator.

### 5. Start the application

Open two terminals from the project root.

**Terminal 1 — Backend**

```bash
npm run dev:server
```

**Terminal 2 — Frontend**

```bash
npm run dev:client
```

### 6. Open PulseBoard

| Component | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000 |
| Swagger API Documentation | http://localhost:5000/api/docs |

---

## 🐳 Docker Deployment

PulseBoard also includes a Docker Compose configuration for running the application with MongoDB, the API, and the frontend.

Create a `.env` file in the project root, next to `docker-compose.yml`:

```env
JWT_SECRET=replace_with_a_long_random_secret
```

Build and start the containers:

```bash
docker compose up --build
```

The frontend is configured to be accessible at:

```text
http://localhost:8080
```

Stop the containers:

```bash
docker compose down
```

*Docker runtime verification is not yet included in the recorded test results.*

---

## 🧪 Testing & Quality Assurance

PulseBoard includes automated backend and frontend test suites.

### Run all tests

```bash
npm test
```

### Run individual checks

```bash
npm --prefix server test
npm --prefix client test
npm --prefix server run lint
npm run build
```

### Verified Test Results

<div align="center">

| Verification | Result |
|---|---:|
| Backend test suites | 6 passed |
| Backend tests | **45 / 45 passed** |
| Frontend test files | 3 passed |
| Frontend tests | **17 / 17 passed** |
| Total automated tests | **62 / 62 passed** |
| ESLint | Clean |
| Production build | Successful |

</div>

### Integration Test Database

By default, integration tests use MongoDB Memory Server.

To use a separate MongoDB test instance, set `TEST_MONGO_URI`. The test helper selects a dedicated database named `pulseboard_test_<pid>` and drops that test database after execution.

**Windows PowerShell:**

```powershell
$env:TEST_MONGO_URI="mongodb://127.0.0.1:27017"
npm --prefix server test
```

**macOS / Linux:**

```bash
TEST_MONGO_URI=mongodb://127.0.0.1:27017 npm --prefix server test
```

Never point `TEST_MONGO_URI` at a database containing data you need to preserve.

For the detailed verification record and manual test checklist, see [`docs/TESTING.md`](docs/TESTING.md).

---

## 🔌 API Overview

Base URL:

```text
/api/v1
```

| Resource | Description |
|---|---|
| `/auth/*` | Registration, login, logout, and authentication |
| `/users` | User-related operations |
| `/services` | Service management |
| `/incidents` | Incident management |
| `/incidents/:id/updates` | Incident timeline updates |
| `/incidents/:id/resolve` | Resolve incidents |
| `/metrics/overview` | Dashboard metrics |
| `/metrics/services/:id/uptime` | Service uptime |
| `/health` | Health check |

Interactive API documentation is available at:

```text
http://localhost:5000/api/docs
```

### HTTP Status Codes

| Status | Meaning |
|---|---|
| `200` | Successful request |
| `201` | Resource created |
| `400` | Validation error |
| `401` | Authentication required |
| `403` | Permission denied |
| `404` | Resource not found |
| `409` | Resource conflict |
| `429` | Rate limit exceeded |

---

## 🔒 Security

Security is incorporated throughout the application:

- Password hashing using bcrypt.
- JWT authentication stored in HTTP-only cookies.
- SameSite cookie protection and secure cookies in production.
- Zod request validation.
- NoSQL operator sanitization.
- Helmet security headers.
- CORS restricted to the configured client origin.
- Rate limiting, including stricter authentication limits.
- Role-based authorization and resource ownership checks.
- Generic authentication errors to reduce information leakage.
- Production-safe error responses without stack traces.
- Environment-based secrets and ignored `.env` files.

---

## 🤖 AI-Assisted Development — Code0

The **Code0 VS Code extension**, configured with OpenRouter, was used as an AI-assisted development and code-analysis tool.

The work included:

1. **Understanding incident lifecycle logic:** Reviewing status transitions, validation, error handling, and service-status synchronization.
2. **Finding test coverage gaps:** Reviewing incident integration tests and identifying edge cases involving severity changes, reopening, and service-status recalculation.
3. **Identifying refactoring opportunities:** Reviewing duplicated incident lookup and error-handling logic and evaluating a reusable helper.

Suggestions were reviewed against the actual codebase rather than accepted blindly.

The detailed activity log, prompts, findings, and verification notes are available in [`docs/CODE0_LOG.md`](docs/CODE0_LOG.md).

---

## 📋 Known Limitations

- Dashboard updates use periodic polling rather than real-time WebSockets.
- Email and Slack notifications are not implemented.
- The application currently supports a single tenant.
- Uptime is calculated from recorded incidents rather than active health probes.
- Password reset and dedicated user-management screens are not implemented.
- Incident timelines are embedded in incident documents; a separate collection may be preferable at substantially higher event volumes.

---

## 📚 Documentation

| Document | Description |
|---|---|
| [`docs/TESTING.md`](docs/TESTING.md) | Automated test results and manual verification checklist |
| [`docs/CODE0_LOG.md`](docs/CODE0_LOG.md) | AI-assisted development activity log |
| [`server/src/docs/`](server/src/docs/) | Backend API documentation |
| [`docker-compose.yml`](docker-compose.yml) | Container orchestration configuration |

---

<div align="center">

## Built with ❤️ using the MERN Stack

**PulseBoard — Bringing clarity to service health and incident management.**

[GitHub Repository](https://github.com/gousekareem/PulseBoard)

<sub>Developed as part of the Frigga Cloud Technical Assessment.</sub>

</div># ◉ PulseBoard

<div align="center">

### Service Health & Incident Management Platform

**Know your services. Track every incident. Stay ahead of downtime.**

A full-stack MERN application that helps engineering teams monitor service health, manage incidents, collaborate through incident timelines, and understand system reliability through meaningful metrics.

<br/>

[![CI](https://github.com/gousekareem/PulseBoard/actions/workflows/ci.yml/badge.svg)](https://github.com/gousekareem/PulseBoard/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Powered-646CFF?logo=vite&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-62%20Passing-success)
![License](https://img.shields.io/badge/Project-Technical%20Assessment-blue)

<br/>

**[Features](#-features)** · **[Screenshots](#-application-preview)** · **[Architecture](#-architecture)** · **[Installation](#-getting-started)** · **[Testing](#-testing--quality-assurance)**

</div>

---

## 📌 Overview

Engineering teams need a reliable way to understand what is running, what is failing, and what needs attention.

**PulseBoard** brings service monitoring and incident management into one centralized dashboard.

Users can register services across multiple environments, create incidents with different severity levels, track their progress through a structured lifecycle, and maintain a chronological record of incident updates.

The dashboard brings the important operational information together, including service health, incident severity, uptime, and Mean Time to Resolution (MTTR).

### Why PulseBoard?

- **Centralized visibility:** Understand service health from one dashboard.
- **Structured incident management:** Track incidents from opening through resolution.
- **Automatic status synchronization:** Service health reflects its active incidents.
- **Actionable metrics:** Understand uptime and incident-resolution performance.
- **Secure collaboration:** Role-based permissions protect sensitive operations.

---

## ✨ Features

### 📊 Operational Dashboard
- Overall service-health status banner.
- Open incidents grouped by severity.
- Incidents-per-day trend visualization.
- Mean Time to Resolution (MTTR).
- Per-service uptime percentages.
- Automatic merging of overlapping downtime intervals.

### 🛠️ Service Management
- Create, edit, view, and delete services.
- Support for Production, Staging, and Development environments.
- Track service states: Operational, Degraded, and Outage.
- Enforce unique service names within each environment.
- Apply ownership and administrator permissions.

### 🚨 Incident Management
- Create incidents with SEV1, SEV2, and SEV3 severity levels.
- Assign incidents to team members.
- Track the incident lifecycle:

  `Open → Investigating → Identified → Resolved`

- Reopen resolved incidents.
- Change incident severity.
- Add chronological incident timeline updates.
- Automatically synchronize service status when incidents change.

### 🔐 Authentication & Authorization
- User registration, login, and logout.
- JWT-based authentication using HTTP-only cookies.
- Password hashing with bcrypt.
- Role-based access control:
  - **Admin:** Administrative operations and service deletion.
  - **Member:** Authorized service and incident operations.
- Ownership checks and protected API routes.

### 🔎 Search & User Experience
- Search, filtering, and pagination.
- URL-persisted incident filters.
- Debounced search inputs.
- Loading skeletons and empty states.
- Error handling with retry functionality.
- Toast notifications and confirmation dialogs.
- Responsive layouts for desktop and mobile.
- Keyboard-accessible modal interactions.
- Per-page browser titles and favicon.

---

## 🖥️ Application Preview

<div align="center">

### Dashboard

![PulseBoard Dashboard](docs/screenshots/dashboard.png)

*Centralized service health, incident metrics, and operational overview.*

### Authentication

![PulseBoard Login](docs/screenshots/login.png)

*Secure sign-in experience.*

### Registration

![PulseBoard Registration](docs/screenshots/signup.png)

*New users can create an account and join the platform.*

</div>

---

## 🧰 Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, React Router |
| State & Data | TanStack Query, Axios |
| Forms & Validation | React Hook Form, Zod |
| Styling | Tailwind CSS v4 |
| Visualization | Recharts |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs, HTTP-only cookies |
| Security | Helmet, CORS, express-rate-limit |
| Logging & API Docs | Pino, Swagger UI |
| Backend Testing | Jest, Supertest |
| Frontend Testing | Vitest, React Testing Library |
| Code Quality | ESLint |
| Deployment & Automation | Docker Compose, GitHub Actions |

---

## 🏗️ Architecture

PulseBoard follows a modular client-server architecture with a clear separation between presentation, business logic, and data access.

```text
                 ┌──────────────────────────┐
                 │       React Client       │
                 │                          │
                 │ Pages · Components       │
                 │ Hooks · Context · API    │
                 └────────────┬─────────────┘
                              │
                       REST API / JSON
                              │
                 ┌────────────▼─────────────┐
                 │      Express Server      │
                 │                          │
                 │ Routes → Validation      │
                 │ Controllers → Services   │
                 │ Middleware → Utilities   │
                 └────────────┬─────────────┘
                              │
                          Mongoose
                              │
                 ┌────────────▼─────────────┐
                 │         MongoDB          │
                 │                          │
                 │ Users · Services         │
                 │ Incidents · Timelines    │
                 └──────────────────────────┘
```

### Project Structure

```text
PulseBoard/
│
├── client/
│   ├── public/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── context/
│       ├── hooks/
│       ├── pages/
│       ├── schemas/
│       ├── utils/
│       └── test/
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── validators/
│   │   └── docs/
│   │
│   └── tests/
│       ├── unit/
│       └── integration/
│
├── docs/
│   ├── screenshots/
│   ├── TESTING.md
│   └── CODE0_LOG.md
│
├── .github/
│   └── workflows/
│
├── docker-compose.yml
├── package.json
└── README.md
```

### Engineering Decisions

- **Layered backend:** Controllers handle HTTP concerns, while business rules live in dedicated service modules.
- **Schema validation:** Zod validates request bodies, query parameters, and route parameters.
- **Centralized errors:** A shared error handler provides consistent API error responses.
- **Incident timeline:** Timeline updates are embedded in the incident document to keep the incident history together.
- **Derived service health:** Active incidents determine service status, with the most severe active incident taking precedence.
- **Reliable uptime calculations:** Overlapping incident intervals are merged to avoid double-counting downtime.

---

## 🚀 Getting Started

### Prerequisites

Install the following before running the application:

- Node.js **20.19+** (Node.js 22 LTS recommended).
- npm.
- MongoDB running locally, through Docker, or via MongoDB Atlas.

### 1. Clone the repository

```bash
git clone https://github.com/gousekareem/PulseBoard.git
cd PulseBoard
```

### 2. Install dependencies

```bash
npm run install:all
```

### 3. Configure environment variables

Create the server environment file.

**Windows PowerShell:**

```powershell
Copy-Item server/.env.example server/.env
```

**macOS / Linux:**

```bash
cp server/.env.example server/.env
```

Update `server/.env` with your configuration:

```env
MONGO_URI=mongodb://127.0.0.1:27017/pulseboard
JWT_SECRET=replace_with_a_long_random_secret
```

Use a strong, unique JWT secret and your own MongoDB connection string.

### 4. Optional: Load demo data

```bash
npm run seed
```

Demo credentials:

| Field | Value |
|---|---|
| Email | `admin@pulseboard.dev` |
| Password | `Admin1234` |

> ⚠️ **Important:** The seed script clears the database it targets before inserting demo data. Only run it against a disposable development database. Never run it against a database containing data you want to preserve.

Alternatively, start with an empty database and register through the application. The first registered account becomes an administrator.

### 5. Start the application

Open two terminals from the project root.

**Terminal 1 — Backend**

```bash
npm run dev:server
```

**Terminal 2 — Frontend**

```bash
npm run dev:client
```

### 6. Open PulseBoard

| Component | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000 |
| Swagger API Documentation | http://localhost:5000/api/docs |

---

## 🐳 Docker Deployment

PulseBoard also includes a Docker Compose configuration for running the application with MongoDB, the API, and the frontend.

Create a `.env` file in the project root, next to `docker-compose.yml`:

```env
JWT_SECRET=replace_with_a_long_random_secret
```

Build and start the containers:

```bash
docker compose up --build
```

The frontend is configured to be accessible at:

```text
http://localhost:8080
```

Stop the containers:

```bash
docker compose down
```

*Docker runtime verification is not yet included in the recorded test results.*

---

## 🧪 Testing & Quality Assurance

PulseBoard includes automated backend and frontend test suites.

### Run all tests

```bash
npm test
```

### Run individual checks

```bash
npm --prefix server test
npm --prefix client test
npm --prefix server run lint
npm run build
```

### Verified Test Results

<div align="center">

| Verification | Result |
|---|---:|
| Backend test suites | 6 passed |
| Backend tests | **45 / 45 passed** |
| Frontend test files | 3 passed |
| Frontend tests | **17 / 17 passed** |
| Total automated tests | **62 / 62 passed** |
| ESLint | Clean |
| Production build | Successful |

</div>

### Integration Test Database

By default, integration tests use MongoDB Memory Server.

To use a separate MongoDB test instance, set `TEST_MONGO_URI`. The test helper selects a dedicated database named `pulseboard_test_<pid>` and drops that test database after execution.

**Windows PowerShell:**

```powershell
$env:TEST_MONGO_URI="mongodb://127.0.0.1:27017"
npm --prefix server test
```

**macOS / Linux:**

```bash
TEST_MONGO_URI=mongodb://127.0.0.1:27017 npm --prefix server test
```

Never point `TEST_MONGO_URI` at a database containing data you need to preserve.

For the detailed verification record and manual test checklist, see [`docs/TESTING.md`](docs/TESTING.md).

---

## 🔌 API Overview

Base URL:

```text
/api/v1
```

| Resource | Description |
|---|---|
| `/auth/*` | Registration, login, logout, and authentication |
| `/users` | User-related operations |
| `/services` | Service management |
| `/incidents` | Incident management |
| `/incidents/:id/updates` | Incident timeline updates |
| `/incidents/:id/resolve` | Resolve incidents |
| `/metrics/overview` | Dashboard metrics |
| `/metrics/services/:id/uptime` | Service uptime |
| `/health` | Health check |

Interactive API documentation is available at:

```text
http://localhost:5000/api/docs
```

### HTTP Status Codes

| Status | Meaning |
|---|---|
| `200` | Successful request |
| `201` | Resource created |
| `400` | Validation error |
| `401` | Authentication required |
| `403` | Permission denied |
| `404` | Resource not found |
| `409` | Resource conflict |
| `429` | Rate limit exceeded |

---

## 🔒 Security

Security is incorporated throughout the application:

- Password hashing using bcrypt.
- JWT authentication stored in HTTP-only cookies.
- SameSite cookie protection and secure cookies in production.
- Zod request validation.
- NoSQL operator sanitization.
- Helmet security headers.
- CORS restricted to the configured client origin.
- Rate limiting, including stricter authentication limits.
- Role-based authorization and resource ownership checks.
- Generic authentication errors to reduce information leakage.
- Production-safe error responses without stack traces.
- Environment-based secrets and ignored `.env` files.

---

## 🤖 AI-Assisted Development — Code0

The **Code0 VS Code extension**, configured with OpenRouter, was used as an AI-assisted development and code-analysis tool.

The work included:

1. **Understanding incident lifecycle logic:** Reviewing status transitions, validation, error handling, and service-status synchronization.
2. **Finding test coverage gaps:** Reviewing incident integration tests and identifying edge cases involving severity changes, reopening, and service-status recalculation.
3. **Identifying refactoring opportunities:** Reviewing duplicated incident lookup and error-handling logic and evaluating a reusable helper.

Suggestions were reviewed against the actual codebase rather than accepted blindly.

The detailed activity log, prompts, findings, and verification notes are available in [`docs/CODE0_LOG.md`](docs/CODE0_LOG.md).

---

## 📋 Known Limitations

- Dashboard updates use periodic polling rather than real-time WebSockets.
- Email and Slack notifications are not implemented.
- The application currently supports a single tenant.
- Uptime is calculated from recorded incidents rather than active health probes.
- Password reset and dedicated user-management screens are not implemented.
- Incident timelines are embedded in incident documents; a separate collection may be preferable at substantially higher event volumes.

---

## 📚 Documentation

| Document | Description |
|---|---|
| [`docs/TESTING.md`](docs/TESTING.md) | Automated test results and manual verification checklist |
| [`docs/CODE0_LOG.md`](docs/CODE0_LOG.md) | AI-assisted development activity log |
| [`server/src/docs/`](server/src/docs/) | Backend API documentation |
| [`docker-compose.yml`](docker-compose.yml) | Container orchestration configuration |

---

<div align="center">

## Built with ❤️ using the MERN Stack

**PulseBoard — Bringing clarity to service health and incident management.**

[GitHub Repository](https://github.com/gousekareem/PulseBoard)

<sub>Developed as part of the Frigga Cloud Technical Assessment.</sub>

</div>