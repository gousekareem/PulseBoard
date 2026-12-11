# 🚀 PulseBoard

<div align="center">

### Service Health & Incident Management Platform

**Know what's down. Understand why. Restore service faster.**

A full-stack MERN application that helps engineering teams monitor service health, manage incidents, collaborate through incident timelines, and track operational metrics from one centralized dashboard.

<br/>

[![CI](https://github.com/gousekareem/PulseBoard/actions/workflows/ci.yml/badge.svg)](https://github.com/gousekareem/PulseBoard/actions/workflows/ci.yml)
![Node.js](https://img.shields.io/badge/Node.js-20.19%2B-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue)

<br/>

[✨ Features](#-features) · [📸 Screenshots](#-screenshots) · [🏗️ Architecture](#️-architecture) · [⚡ Quick Start](#-quick-start) · [🧪 Testing](#-testing) · [📡 API](#-api-reference)

</div>

---

## 📌 Overview

Engineering teams often manage outages through scattered chat messages, spreadsheets, and manual status updates. PulseBoard brings service health and incident management into one organized workspace.

With PulseBoard, teams can:

- Register and manage services across multiple environments.
- Create incidents with severity levels from SEV1 to SEV3.
- Track incident progress through a structured lifecycle.
- Maintain an append-only timeline of incident updates.
- Automatically derive service health from open incidents.
- Monitor uptime, incident trends, and Mean Time To Resolution (MTTR).
- Search, filter, and paginate service and incident records.

**Built with the MERN stack for the Frigga Cloud technical assessment.**

---

## 📸 Screenshots

A look at the application interface, captured from the running application using demo seed data.

### Dashboard & Incident Management

| Dashboard | Incidents |
|:---:|:---:|
| ![PulseBoard Dashboard](docs/screenshots/dashboard.png) | ![Incident Management](docs/screenshots/incidents.png) |
| **Operational overview** | **Incident tracking** |

### Incident Details & Service Health

| Incident Detail & Timeline | Services |
|:---:|:---:|
| ![Incident detail and timeline](docs/screenshots/incident-detail.png) | ![Service management](docs/screenshots/services.png) |
| **Incident investigation history** | **Service health management** |

### Incident Creation & Authentication

| New Incident Modal | Login |
|:---:|:---:|
| ![New Incident Modal](docs/screenshots/new-incident-modal.png) | ![PulseBoard Login](docs/screenshots/login.png) |
| **Create and report incidents** | **Secure authentication** |

### Registration

<div align="center">

![PulseBoard Registration](docs/screenshots/signup.png)

**New account registration**

</div>

---

## ✨ Features

### 📊 Operational Dashboard

- Centralized service health overview.
- Headline operational status banner.
- Open incidents grouped by severity.
- Incidents-per-day trend visualization.
- Mean Time To Resolution (MTTR).
- Per-service uptime percentage.

### 🖥️ Service Management

- Create, view, update, and delete services.
- Organize services by environment:
  - Production
  - Staging
  - Development
- Track service ownership.
- Enforce role-based permissions.
- Prevent duplicate service names within the same environment.

### 🚨 Incident Management

- Create incidents with SEV1, SEV2, and SEV3 severity.
- Track incident status through a defined lifecycle.
- Assign incidents to users.
- Edit incident severity.
- Reopen resolved incidents.
- Maintain an append-only incident update timeline.
- Search, filter, and paginate incidents.

### 💚 Automatic Service Health

Service status is derived from its open incidents:

| Condition | Service Status |
|:---|:---|
| Any open SEV1 incident | 🔴 Outage |
| Other open incidents exist | 🟡 Degraded |
| No open incidents | 🟢 Operational |
| Service manually placed into maintenance | 🔵 Maintenance |

Health is recalculated when relevant incident or service changes occur. Maintenance status is preserved during automatic health synchronization.

### 🔐 Authentication & Authorization

- User registration and login.
- JWT-based authentication.
- HTTP-only authentication cookies.
- Password hashing using bcrypt.
- Admin and member roles.
- Ownership checks for service editing.
- Admin-only service deletion.

### 🎨 User Experience

- Responsive application layout.
- Loading skeletons.
- Empty and error states.
- Retry actions.
- Toast notifications.
- Confirmation dialogs.
- Keyboard Escape support for modals.
- Application-level error boundary.
- Page-specific document titles.
- Debounced search inputs.

---

## 🛠️ Tech Stack

| Layer | Technologies |
|:---|:---|
| Frontend | React 19, Vite, React Router |
| Data Fetching | TanStack Query, Axios |
| Forms & Validation | React Hook Form, Zod |
| Styling | Tailwind CSS v4 |
| Visualization | Recharts |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Security | Helmet, CORS, express-rate-limit |
| Logging | Pino |
| API Documentation | Swagger UI |
| Backend Testing | Jest, Supertest |
| Frontend Testing | Vitest, React Testing Library |
| Code Quality | ESLint, Prettier |
| Containerization | Docker, Docker Compose |
| CI/CD | GitHub Actions, Dependabot |

---

## 🏗️ Architecture

PulseBoard follows a layered architecture that separates the frontend, HTTP handling, business logic, and persistence.

```mermaid
flowchart TD
    A["React Frontend"] --> B["Express REST API"]
    B --> C["Zod Validation"]
    C --> D["Controllers"]
    D --> E["Service Layer"]
    E --> F["Mongoose Models"]
    F --> G[("MongoDB")]

    style A fill:#61DAFB,color:#111
    style B fill:#222,color:#fff
    style G fill:#47A248,color:#fff
```

### Backend Request Flow

```text
Incoming HTTP Request
        |
        v
Express Route
        |
        v
Zod Validation
        |
        v
Controller
        |
        v
Business Service
        |
        v
Mongoose Model
        |
        v
MongoDB
        |
        v
Standardized API Response
```

### Project Structure

```text
PulseBoard/
│
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── schemas/
│   │   ├── utils/
│   │   └── test/
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── validators/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── utils/
│   │   └── docs/
│   ├── tests/
│   └── package.json
│
├── docs/
│   ├── screenshots/
│   ├── TESTING.md
│   └── CODE0_LOG.md
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── docker-compose.yml
├── package.json
└── README.md
```

---

## 🔄 Incident Lifecycle

Incidents follow a controlled state-transition workflow.

```mermaid
stateDiagram-v2
    [*] --> open
    open --> investigating
    open --> identified
    open --> resolved

    investigating --> open
    investigating --> identified
    investigating --> resolved

    identified --> investigating
    identified --> resolved

    resolved --> investigating : Reopen
```

### Service Health Derivation

```mermaid
flowchart TD
    A["Incident or service changes"] --> B{"Service in maintenance?"}

    B -->|Yes| C["Preserve maintenance status"]
    B -->|No| D{"Any open SEV1?"}

    D -->|Yes| E["OUTAGE"]
    D -->|No| F{"Any open incident?"}

    F -->|Yes| G["DEGRADED"]
    F -->|No| H["OPERATIONAL"]

    style E fill:#dc2626,color:#fff
    style G fill:#d97706,color:#fff
    style H fill:#16a34a,color:#fff
    style C fill:#2563eb,color:#fff
```

---

## ⚡ Quick Start

### Prerequisites

Install the following:

- **Node.js:** 20.19+ (Node.js 22 LTS recommended).
- **npm:** Included with Node.js.
- **MongoDB:** Local installation, Docker, or MongoDB Atlas.
- **Git:** For cloning the repository.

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

Copy the example environment file.

**Windows PowerShell:**

```powershell
Copy-Item server/.env.example server/.env
```

**macOS / Linux:**

```bash
cp server/.env.example server/.env
```

Open `server/.env` and configure your database connection and JWT secret.

```env
MONGO_URI=mongodb://127.0.0.1:27017/pulseboard
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

Use a securely generated random secret. Do not commit `.env` files or real secrets to Git.

### 4. Optional: Seed demo data

```bash
npm run seed
```

> ⚠️ **Important:** The seed command deletes existing users, services, and incidents in its target database before inserting demo data. Use a disposable database. It refuses to run in production.

Demo credentials after seeding:

| Field | Value |
|:---|:---|
| Email | `admin@pulseboard.dev` |
| Password | `Admin1234` |

Without demo seeding, register through the application. The first registered account becomes an administrator.

### 5. Start the backend

Open terminal 1:

```bash
npm run dev:server
```

Backend:

```text
http://localhost:5000
```

Swagger documentation:

```text
http://localhost:5000/api/docs
```

### 6. Start the frontend

Open terminal 2:

```bash
npm run dev:client
```

Frontend:

```text
http://localhost:5173
```

**PulseBoard is now running locally.**

---

## ⚙️ Configuration

Environment variables are configured in `server/.env`.

| Variable | Description | Default |
|:---|:---|:---|
| `MONGO_URI` | MongoDB connection string | Required |
| `JWT_SECRET` | JWT signing secret | Required |
| `JWT_EXPIRES_IN` | JWT and cookie lifetime | `7d` |
| `PORT` | API server port | `5000` |
| `CLIENT_ORIGIN` | Allowed frontend origin | `http://localhost:5173` |
| `TRUST_PROXY` | Number of trusted reverse proxies | `0` outside production |
| `COOKIE_SECURE` | Override Secure cookie flag | Environment-dependent |

Generate a strong secret:

**macOS / Linux / Git Bash:**

```bash
openssl rand -hex 32
```

**Windows PowerShell:**

```powershell
$bytes = New-Object byte[] 48
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
[Convert]::ToBase64String($bytes)
$rng.Dispose()
```

---

## 🐳 Docker Deployment

PulseBoard includes Docker Compose configuration for running the application stack:

- MongoDB database.
- Express API.
- React production build served through Nginx.

### Start the stack

Create a `.env` file next to `docker-compose.yml` and configure a real `JWT_SECRET`.

```env
JWT_SECRET=your_secure_random_secret
```

Build and start:

```bash
docker compose up --build
```

Open the application:

```text
http://localhost:8080
```

Stop the stack:

```bash
docker compose down
```

### Docker Notes

- Nginx serves the React production build.
- Nginx proxies `/api/` requests to the backend.
- MongoDB is not published directly to the host.
- `TRUST_PROXY=1` is configured for the reverse-proxy setup.
- `COOKIE_SECURE=false` is used for local HTTP. Enable secure cookies when deploying behind HTTPS.

See [`docs/TESTING.md`](docs/TESTING.md) for the verification record.

---

## 🧪 Testing

PulseBoard includes backend unit tests, backend integration tests, and frontend component tests.

### Run the complete test suite

```bash
npm test
```

### Run lint

```bash
npm run lint
```

### Check formatting

```bash
npm run format:check
```

### Build the frontend

```bash
npm run build
```

### Integration tests with MongoDB

Integration suites cover:

- Authentication.
- Services.
- Incidents.
- Metrics.

By default, the integration tests use `mongodb-memory-server`, which downloads a MongoDB binary on its first run.

To use a local MongoDB instance:

**Windows PowerShell:**

```powershell
$env:TEST_MONGO_URI="mongodb://127.0.0.1:27017"
npm --prefix server test
```

**macOS / Linux:**

```bash
TEST_MONGO_URI=mongodb://127.0.0.1:27017 npm --prefix server test
```

Tests use a throw-away database named `pulseboard_test_<pid>` and remove it afterward.

### Continuous Integration

GitHub Actions runs automated checks on every push:

- Prettier formatting verification.
- Backend ESLint.
- Backend tests against a MongoDB service container.
- Frontend ESLint.
- Frontend tests.
- Frontend production build.

Workflow:

[`.github/workflows/ci.yml`](.github/workflows/ci.yml)

Detailed test scope, manual verification checklist, and test records:

[`docs/TESTING.md`](docs/TESTING.md)

---

## 📡 API Reference

Interactive API documentation is available through Swagger UI:

```text
http://localhost:5000/api/docs
```

Base API path:

```text
/api/v1
```

### Main Endpoints

| Endpoint | Method | Description |
|:---|:---|:---|
| `/auth/register` | POST | Register a user |
| `/auth/login` | POST | Authenticate a user |
| `/auth/logout` | POST | Log out |
| `/auth/me` | GET | Get current user |
| `/users` | GET | List users for assignee selection |
| `/services` | GET | List services |
| `/services` | POST | Create a service |
| `/services/:id` | GET | Get a service |
| `/services/:id` | PATCH | Update a service |
| `/services/:id` | DELETE | Delete a service |
| `/incidents` | GET | List and filter incidents |
| `/incidents` | POST | Create an incident |
| `/incidents/:id` | GET | Get incident details |
| `/incidents/:id` | PATCH | Update an incident |
| `/incidents/:id/updates` | POST | Add a timeline update |
| `/incidents/:id/resolve` | POST | Resolve an incident |
| `/metrics/overview` | GET | Dashboard metrics |
| `/metrics/services/:id/uptime` | GET | Service uptime |
| `/health` | GET | Liveness check |
| `/ready` | GET | Readiness check |

### HTTP Status Codes

| Code | Meaning |
|:---:|:---|
| `200` | OK |
| `201` | Created |
| `400` | Validation error |
| `401` | Unauthenticated |
| `403` | Forbidden |
| `404` | Resource not found |
| `409` | Conflict |
| `429` | Rate limit exceeded |

---

## 🔐 Security

Security controls implemented in PulseBoard include:

- Password hashing using bcrypt with cost factor 12.
- JWT authentication through HTTP-only cookies.
- SameSite=Lax cookie configuration.
- Secure cookies in production.
- Zod validation for request bodies, parameters, and queries.
- Removal of MongoDB operator keys from untrusted input.
- Request body size limit of 50 KB.
- Helmet security headers on API responses.
- CORS restricted to the configured frontend origin.
- Rate limiting for authentication and general API requests.
- Role-based authorization and ownership checks.
- Generic authentication error messages.
- No stack traces in production error responses.
- Environment-based secrets with production placeholder checks.

The `.env` file is excluded from version control.

---

## 🧠 Engineering Decisions & Trade-offs

### Layered backend architecture

HTTP handling and business logic are separated. Controllers handle requests and responses, while service modules contain the business rules.

### Zod validation

Request bodies, query parameters, and route parameters are validated before controller execution.

### Embedded incident timeline

Timeline updates are embedded in the incident document. This keeps incident history available alongside the incident itself. A separate collection could be considered for very high-volume deployments.

### Derived service health

Service health is recalculated from open incidents rather than manually maintained, reducing the risk of inconsistent status.

### Uptime calculation

Uptime is calculated from incident intervals:

1. Clamp incident intervals to the requested reporting window.
2. Merge overlapping intervals.
3. Calculate total downtime without double-counting overlaps.
4. Divide incident-free time by the reporting window.

Every open incident counts as downtime regardless of severity. This is an incident-based estimate, not active-probe availability monitoring.

### MTTR calculation

MTTR is calculated as the mean of `resolvedAt - startedAt` for incidents resolved within the reporting window. A reopened incident retains its original `startedAt`.

### Cookie-based authentication

The JWT is stored in an HTTP-only cookie rather than local storage, preventing JavaScript from directly reading the token.

---

## ⚠️ Known Limitations

The following are known design limitations and potential future improvements:

- **Open registration:** Anyone who can reach the application can register as a member.
- **Flat incident permissions:** Any signed-in member can edit, reopen, or resolve incidents.
- **No token revocation:** Logout clears the cookie, but an already copied token remains valid until expiration.
- **Concurrency:** Database transactions are not used for simultaneous first registrations or incident resolutions.
- **Service deletion:** Deleting a service also deletes its resolved incident history.
- **No active health probes:** Uptime is derived from recorded incidents.
- **Polling:** The dashboard polls every 30 seconds instead of using real-time push updates.
- **No notifications:** Email and Slack notifications are not implemented.
- **Single tenant:** Multi-team tenancy is not implemented.
- **No password reset:** Password recovery is not currently available.
- **No user-management screen:** User administration is limited.
- **Embedded timeline:** Incident updates are stored in the incident document.
- **Nginx security headers:** The Nginx SPA container does not add the same security headers as the API's Helmet middleware.

---

## 🤖 AI Development Experience — Code0

I used the **Code0 VS Code extension**, configured with OpenRouter, as a code-analysis assistant. Other AI assistants were also used for planning, scaffolding, review, and documentation.

The Code0 activities documented here were checked against the actual source code before accepting suggestions.

### Activity 1 — Understanding the incident lifecycle

Used Code0 to explain `incidentService.js`, including:

- Incident status transitions.
- Validation rules.
- Error handling.
- How open incidents drive service health.

The transition table and synchronization logic were then reviewed manually.

### Activity 2 — Identifying a test coverage gap

Code0 reviewed the incident integration tests and identified an untested service-status recalculation scenario:

**Resolving a SEV1 incident while a SEV3 incident remains open.**

The suggested test was corrected, executed, and added as a regression test.

### Activity 3 — Refactoring duplicated lookup logic

Code0 identified duplicated incident lookup and not-found handling in:

- `update()`
- `addUpdate()`
- `resolve()`

A private helper, `findIncidentOrThrow(id)`, was introduced to centralize the repeated logic while leaving `getById()` unchanged.

Tests and lint were rerun after the refactor.

**Full activity log:** [`docs/CODE0_LOG.md`](docs/CODE0_LOG.md)

---

## 📚 Documentation

| Document | Description |
|:---|:---|
| [`README.md`](README.md) | Project overview and setup |
| [`docs/TESTING.md`](docs/TESTING.md) | Test scope and verification record |
| [`docs/CODE0_LOG.md`](docs/CODE0_LOG.md) | Code0 activity log |
| `/api/docs` | Interactive Swagger API documentation |

---

## 🚀 Future Improvements

Potential areas for further development:

- Active service health monitoring.
- Real-time incident updates using WebSockets.
- Email and Slack notifications.
- Multi-tenant team workspaces.
- Incident audit history.
- Token revocation and session management.
- Password reset and user administration.
- Dedicated incident timeline storage.
- Expanded deployment security headers.

---

## 👨‍💻 Author

**Shaik Kareem**

GitHub: [@gousekareem](https://github.com/gousekareem)

Project: [PulseBoard](https://github.com/gousekareem/PulseBoard)

---

<div align="center">

### ⭐ If you find PulseBoard interesting, consider giving the repository a star!

**Built with React · Express · MongoDB · Node.js**

</div>
