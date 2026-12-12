<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/banner-light.svg">
  <img alt="PulseBoard: Service Health and Incident Management Platform" src="docs/assets/banner-light.svg" width="100%">
</picture>

A full-stack MERN application that helps engineering teams monitor service health, manage incidents, collaborate through incident timelines, and track operational metrics from one dashboard.

[![CI](https://github.com/gousekareem/PulseBoard/actions/workflows/ci.yml/badge.svg)](https://github.com/gousekareem/PulseBoard/actions/workflows/ci.yml)
![Node.js](https://img.shields.io/badge/Node.js-20.19%2B-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

**[Live Demo](https://pulseboard-frontend-pl84.onrender.com)**
&nbsp;|&nbsp;
**[Demo Video](https://drive.google.com/file/d/1vcb0pu-ithCauGH2zWBJzF5E-1P-o5EP/view?usp=sharing)**
&nbsp;|&nbsp;
**[API Readiness](https://pulseboard-api-jm96.onrender.com/api/v1/ready)**

<br>

[Overview](#overview) &nbsp;/&nbsp;
[Live Demo](#live-demo) &nbsp;/&nbsp;
[Screenshots](#screenshots) &nbsp;/&nbsp;
[Features](#features) &nbsp;/&nbsp;
[Architecture](#architecture) &nbsp;/&nbsp;
[Quick Start](#quick-start) &nbsp;/&nbsp;
[Testing](#testing) &nbsp;/&nbsp;
[API](#api-reference) &nbsp;/&nbsp;
[Limitations](#known-limitations)

</div>

---

## Table of contents

1. [Overview](#overview)
2. [Live demo](#live-demo)
3. [Screenshots](#screenshots)
4. [Features](#features)
5. [Tech stack](#tech-stack)
6. [Architecture](#architecture)
7. [Application navigation](#application-navigation)
8. [Incident lifecycle and service health](#incident-lifecycle-and-service-health)
9. [Quick start](#quick-start)
10. [Configuration](#configuration)
11. [Docker](#docker)
12. [Deployment on Render](#deployment-on-render)
13. [Testing](#testing)
14. [API reference](#api-reference)
15. [Security](#security)
16. [Engineering decisions and trade-offs](#engineering-decisions-and-trade-offs)
17. [Known limitations](#known-limitations)
18. [AI development experience](#ai-development-experience)
19. [Documentation](#documentation)
20. [Future improvements](#future-improvements)
21. [Author](#author)

---

## Overview

Engineering teams often manage outages through scattered chat messages, spreadsheets and manual status updates. PulseBoard brings service health and incident management into one organised workspace.

With PulseBoard, teams can:

- Register and manage services across multiple environments.
- Open incidents with severity levels from SEV1 to SEV3.
- Move incidents through a validated lifecycle.
- Keep an append-only timeline of incident updates.
- Derive service health automatically from open incidents.
- Monitor uptime, incident trends and Mean Time To Resolution (MTTR).
- Search, filter and paginate service and incident records.

Built with the MERN stack for the Frigga Cloud technical assessment.

---

## Live demo

| Resource | Link |
|:---|:---|
| Live application | https://pulseboard-frontend-pl84.onrender.com |
| API readiness check | https://pulseboard-api-jm96.onrender.com/api/v1/ready |
| Demo video | [Google Drive](https://drive.google.com/file/d/1vcb0pu-ithCauGH2zWBJzF5E-1P-o5EP/view?usp=sharing) |

> **Note:** The live demo runs on a free hosting tier. After a period of inactivity the first request can take up to a minute while the service wakes up. Registration is open, so please use sample data only. The first registered account becomes an administrator; later accounts are members.

---

## Screenshots

Captured from the running application.

| Dashboard | Incidents |
|:---:|:---:|
| ![PulseBoard dashboard](docs/screenshots/dashboard.png) | ![Incident list](docs/screenshots/incidents.png) |
| **Operational overview** | **Incident tracking** |

| Incident detail and timeline | Services |
|:---:|:---:|
| ![Incident detail and timeline](docs/screenshots/incident-detail.png) | ![Service management](docs/screenshots/Services.png) |
| **Investigation history** | **Service health management** |

| New incident | Login |
|:---:|:---:|
| ![New incident dialog](docs/screenshots/new-incident-modal.png) | ![Login page](docs/screenshots/login.png) |
| **Report an incident** | **Authentication** |

<div align="center">

![Registration page](docs/screenshots/signup.png)

**Registration**

</div>

---

## Features

<table>
<tr>
<td width="50%" valign="top">

### Operational dashboard

- Headline status banner.
- Open incidents grouped by severity.
- Incidents-per-day trend chart.
- Mean Time To Resolution (MTTR).
- Per-service uptime percentage.

### Service management

- Create, view, update and delete services.
- Environments: production, staging, development.
- Service ownership tracking.
- Unique name per environment.
- Role-based permissions.

</td>
<td width="50%" valign="top">

### Incident management

- Severity levels SEV1, SEV2 and SEV3.
- Validated status lifecycle.
- Assignment to users.
- Severity editing.
- Reopening of resolved incidents.
- Append-only update timeline.
- Search, filter and pagination.

### Authentication and authorization

- Registration and login.
- JWT in an HTTP-only cookie.
- bcrypt password hashing.
- Admin and member roles.
- Ownership checks; admin-only service deletion.

</td>
</tr>
</table>

### Automatic service health

Service status is derived from its open incidents and recalculated whenever relevant incident or service changes occur.

| Condition | Service status |
|:---|:---|
| Any open SEV1 incident | Outage |
| Other open incidents exist | Degraded |
| No open incidents | Operational |
| Service manually placed into maintenance | Maintenance (preserved during synchronisation) |

### User experience

- Responsive layout down to phone width.
- Loading skeletons, empty states, error states and retry actions.
- Toast notifications and confirmation dialogs.
- Escape key closes modals.
- Application-level error boundary.
- Page-specific document titles.
- Debounced search inputs.

---

## Tech stack

| Layer | Technologies |
|:---|:---|
| Frontend | React 19, Vite, React Router |
| Data fetching | TanStack Query, Axios |
| Forms and validation | React Hook Form, Zod |
| Styling | Tailwind CSS v4 |
| Charts | Recharts |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Security | Helmet, CORS, express-rate-limit |
| Logging | Pino |
| API documentation | Swagger UI |
| Backend testing | Jest, Supertest |
| Frontend testing | Vitest, React Testing Library |
| Code quality | ESLint, Prettier |
| Containers | Docker, Docker Compose |
| CI and maintenance | GitHub Actions, Dependabot |

---

## Architecture

PulseBoard uses a layered architecture that separates HTTP handling, validation, business rules and persistence.

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/request-flow-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/request-flow-light.svg">
  <img alt="Backend request flow: browser, route, validation, controller, service, model, MongoDB" src="docs/assets/request-flow-light.svg" width="100%">
</picture>

</div>

| Layer | Responsibility |
|:---|:---|
| Route | Maps a URL and method to middleware and a controller. |
| Validation | Zod schemas validate body, params and query; the result is stored on `req.valid`. |
| Controller | Translates HTTP into service calls and service results into responses. |
| Service | Holds business rules such as lifecycle transitions, health derivation and metrics. |
| Model | Mongoose schemas, indexes and persistence. |
| Error handler | One central handler returns `{ success, message, errors[] }`. |

<details>
<summary><strong>Project structure</strong></summary>

```text
PulseBoard/
|-- client/
|   |-- src/
|   |   |-- api/            Axios instance and API calls
|   |   |-- components/     Shared UI components
|   |   |-- context/        Authentication context
|   |   |-- hooks/          Reusable hooks
|   |   |-- pages/          Route-level pages
|   |   |-- schemas/        Zod form schemas
|   |   |-- utils/          Formatting helpers
|   |   `-- test/           Component and workflow tests
|   `-- package.json
|
|-- server/
|   |-- src/
|   |   |-- config/         Environment configuration
|   |   |-- models/         Mongoose models
|   |   |-- validators/     Zod request schemas
|   |   |-- middleware/     Auth, validation, errors
|   |   |-- routes/         Route definitions
|   |   |-- controllers/    HTTP layer
|   |   |-- services/       Business logic
|   |   |-- utils/          Seed script and helpers
|   |   `-- docs/           OpenAPI specification
|   |-- tests/              Unit and integration tests
|   `-- package.json
|
|-- docs/
|   |-- assets/             README graphics
|   |-- screenshots/
|   |-- TESTING.md
|   `-- CODE0_LOG.md
|
|-- .github/workflows/ci.yml
|-- docker-compose.yml
|-- package.json
`-- README.md
```

</details>

---

## Application navigation

How a user moves through the application. The red marker shows where a SEV1 incident is reflected.

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/navigation-flow-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/navigation-flow-light.svg">
  <img alt="Application navigation: login, dashboard, services, incidents, incident detail" src="docs/assets/navigation-flow-light.svg" width="100%">
</picture>

</div>

Typical walkthrough:

1. Register or log in. The first registered account becomes an administrator.
2. Create services on the Services page.
3. Open an incident from the Incidents page and choose the affected service and a severity.
4. A SEV1 incident turns the dashboard banner red and the service status to Outage.
5. Post updates on the incident page and move it through its statuses.
6. Resolve the incident. The service returns to Operational when no other incident remains open.

---

## Incident lifecycle and service health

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

Service health is derived from open incidents every time something relevant changes.

```mermaid
flowchart TD
    A["Incident or service changes"] --> B{"Service in maintenance?"}
    B -->|Yes| C["Keep maintenance status"]
    B -->|No| D{"Any open SEV1?"}
    D -->|Yes| E["Outage"]
    D -->|No| F{"Any open incident?"}
    F -->|Yes| G["Degraded"]
    F -->|No| H["Operational"]
```

---

## Quick start

### Prerequisites

- **Node.js** 20.19 or newer (Node.js 22 LTS recommended). npm is included.
- **MongoDB**: a local install, Docker, or MongoDB Atlas.
- **Git**.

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

**Windows PowerShell**

```powershell
Copy-Item server/.env.example server/.env
```

**macOS / Linux**

```bash
cp server/.env.example server/.env
```

Edit `server/.env`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/pulseboard
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

Use a securely generated secret. Never commit `.env` files or real secrets.

### 4. Optional: seed demo data

```bash
npm run seed
```

> **Warning:** The seed command deletes existing users, services and incidents in its target database before inserting demo data. Use a disposable database. It refuses to run in production.

| Field | Value |
|:---|:---|
| Email | `admin@pulseboard.dev` |
| Password | `Admin1234` |

Without seeding, register through the application. The first account becomes an administrator.

### 5. Start the backend (terminal 1)

```bash
npm run dev:server
```

- API: http://localhost:5000
- Swagger documentation: http://localhost:5000/api/docs

### 6. Start the frontend (terminal 2)

```bash
npm run dev:client
```

- Application: http://localhost:5173

---

## Configuration

Environment variables are read from `server/.env`.

| Variable | Description | Default |
|:---|:---|:---|
| `MONGO_URI` | MongoDB connection string | Required |
| `JWT_SECRET` | JWT signing secret; placeholder values are rejected in production | Required |
| `JWT_EXPIRES_IN` | JWT and cookie lifetime | `7d` |
| `PORT` | API server port | `5000` |
| `CLIENT_ORIGIN` | Allowed frontend origin for CORS | `http://localhost:5173` |
| `TRUST_PROXY` | Number of trusted reverse proxies | `0`, or `1` in production |
| `COOKIE_SECURE` | Override the Secure cookie flag | `true` in production |

Generate a strong secret:

```bash
openssl rand -hex 32
```

```powershell
$bytes = New-Object byte[] 48
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
[Convert]::ToBase64String($bytes)
$rng.Dispose()
```

---

## Docker

Docker Compose runs the full stack: MongoDB, the Express API, and the React production build served through Nginx.

Create a `.env` file next to `docker-compose.yml`:

```env
JWT_SECRET=your_secure_random_secret
```

```bash
docker compose up --build
```

Open http://localhost:8080. Stop the stack with `docker compose down`.

- Nginx serves the React build and proxies `/api/` to the backend.
- MongoDB is not published to the host.
- `TRUST_PROXY=1` is set for the reverse-proxy setup.
- `COOKIE_SECURE=false` is used for local HTTP. Use secure cookies behind HTTPS.

The verification record is in [`docs/TESTING.md`](docs/TESTING.md).

---

## Deployment on Render

The live demo uses two Render services and MongoDB Atlas.

| Component | Setup |
|:---|:---|
| API | Web Service, root directory `server`, build `npm ci`, start `npm start` |
| Frontend | Static Site, root directory `client`, build `npm ci && npm run build`, publish `dist` |
| Database | MongoDB Atlas, network access allowed for the host |
| Routing | Static-site rewrite rules: `/api/*` to the API service, and `/*` to `/index.html` |

Because the client calls the API at the relative path `/api/v1`, the rewrite keeps the browser on a single origin, which lets the HTTP-only login cookie work without cross-site cookie settings.

API environment variables: `NODE_VERSION=22`, `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, and `CLIENT_ORIGIN` set to the frontend URL.

---

## Testing

PulseBoard has backend unit tests, backend integration tests and frontend component and workflow tests.

```bash
npm test                 # server and client tests
npm run lint             # ESLint (server and client)
npm run format:check     # Prettier
npm run build            # production build of the client
```

Integration suites cover authentication, services, incidents and metrics. By default they use `mongodb-memory-server`, which downloads a MongoDB binary on first run. To use your own MongoDB:

**Windows PowerShell**

```powershell
$env:TEST_MONGO_URI="mongodb://127.0.0.1:27017"
npm --prefix server test
```

**macOS / Linux**

```bash
TEST_MONGO_URI=mongodb://127.0.0.1:27017 npm --prefix server test
```

Tests use a throw-away database named `pulseboard_test_<pid>` and remove it afterwards.

### Continuous integration

GitHub Actions runs three jobs on every push:

| Job | Checks |
|:---|:---|
| Format | Prettier verification |
| Server | ESLint and Jest against a MongoDB service container |
| Client | ESLint, Vitest and the production build |

Workflow file: [`.github/workflows/ci.yml`](.github/workflows/ci.yml). Test scope, the manual checklist and recorded results: [`docs/TESTING.md`](docs/TESTING.md).

---

## API reference

Interactive documentation is available through Swagger UI at `/api/docs`. The base path is `/api/v1`.

<details open>
<summary><strong>Endpoints</strong></summary>

| Endpoint | Method | Description |
|:---|:---:|:---|
| `/auth/register` | POST | Register a user |
| `/auth/login` | POST | Authenticate a user |
| `/auth/logout` | POST | Log out |
| `/auth/me` | GET | Current user |
| `/users` | GET | List users for assignee selection |
| `/services` | GET | List services |
| `/services` | POST | Create a service |
| `/services/:id` | GET | Get a service |
| `/services/:id` | PATCH | Update a service |
| `/services/:id` | DELETE | Delete a service |
| `/incidents` | GET | List and filter incidents |
| `/incidents` | POST | Create an incident |
| `/incidents/:id` | GET | Incident details |
| `/incidents/:id` | PATCH | Update an incident |
| `/incidents/:id/updates` | POST | Add a timeline update |
| `/incidents/:id/resolve` | POST | Resolve an incident |
| `/metrics/overview` | GET | Dashboard metrics |
| `/metrics/services/:id/uptime` | GET | Service uptime |
| `/health` | GET | Liveness check |
| `/ready` | GET | Readiness check (503 if the database is not connected) |

</details>

<details>
<summary><strong>HTTP status codes</strong></summary>

| Code | Meaning |
|:---:|:---|
| 200 | OK |
| 201 | Created |
| 400 | Validation error |
| 401 | Unauthenticated |
| 403 | Forbidden |
| 404 | Not found |
| 409 | Conflict |
| 429 | Rate limit exceeded |

</details>

---

## Security

- Password hashing with bcrypt, cost factor 12.
- JWT stored in an HTTP-only, SameSite=Lax cookie; Secure in production.
- Zod validation of request bodies, parameters and queries.
- MongoDB operator keys removed from untrusted input.
- Request body size limit of 50 KB.
- Helmet security headers on API responses.
- CORS restricted to the configured frontend origin.
- Rate limiting for authentication and general API requests.
- Role-based authorization and ownership checks.
- Generic authentication error messages.
- Login takes the same time whether or not the email exists.
- No stack traces in production error responses.
- Production refuses placeholder JWT secrets.
- `.env` files are excluded from version control.

---

## Engineering decisions and trade-offs

**Layered backend.** Controllers handle HTTP; service modules hold the business rules. This keeps rules testable without HTTP.

**Zod validation.** Request bodies, queries and route parameters are validated before a controller runs.

**Embedded incident timeline.** Updates are stored inside the incident document so history is always read with the incident. A separate collection would suit very high-volume deployments.

**Derived service health.** Status is recalculated from open incidents instead of maintained by hand, which prevents inconsistent states.

**Uptime calculation.**

1. Clamp incident intervals to the reporting window, and to the service's age.
2. Merge overlapping intervals.
3. Total the downtime without double counting.
4. Divide by the length of the window.

Every open incident counts as downtime regardless of severity. This is an incident-based estimate, not active-probe availability monitoring.

**MTTR calculation.** The mean of `resolvedAt - startedAt` for incidents resolved within the window. A reopened incident keeps its original `startedAt`.

**Cookie-based authentication.** The JWT lives in an HTTP-only cookie rather than local storage, so scripts cannot read it.

---

## Known limitations

- **Open registration:** anyone who can reach the application can register as a member.
- **Flat incident permissions:** any signed-in member can edit, reopen or resolve incidents.
- **No token revocation:** logout clears the cookie, but a copied token stays valid until it expires.
- **Concurrency:** transactions are not used for simultaneous first registrations or incident resolutions.
- **Service deletion:** deleting a service also deletes its resolved incident history.
- **No active health probes:** uptime is derived from recorded incidents.
- **Polling:** the dashboard polls every 30 seconds instead of receiving push updates.
- **No notifications:** email and Slack notifications are not implemented.
- **Single tenant:** multi-team tenancy is not implemented.
- **No password reset or user-management screen.**
- **Nginx headers:** the Nginx SPA container does not add the security headers that Helmet adds to the API.

---

## AI development experience

I used the **Code0 VS Code extension**, configured with OpenRouter, as a code-analysis assistant. Other AI assistants were also used for planning, scaffolding, review and documentation. The activities below are the ones carried out with Code0, and each was checked against the actual source code before a suggestion was accepted.

**Activity 1: understanding the incident lifecycle.** Code0 explained `incidentService.js`, covering status transitions, validation rules, error handling and how open incidents drive service health. I then reviewed the transition table and synchronisation logic manually.

**Activity 2: finding a test coverage gap.** Code0 reviewed the incident integration tests and identified an untested scenario: resolving a SEV1 incident while a SEV3 incident remains open. The suggested test was corrected, executed and added as a regression test.

**Activity 3: refactoring duplicated lookup logic.** Code0 found duplicated incident lookup and not-found handling in `update()`, `addUpdate()` and `resolve()`. A private helper, `findIncidentOrThrow(id)`, now centralises it, and `getById()` is unchanged. Tests and lint were rerun after the refactor.

Full log: [`docs/CODE0_LOG.md`](docs/CODE0_LOG.md)

---

## Documentation

| Document | Description |
|:---|:---|
| [`docs/TESTING.md`](docs/TESTING.md) | Test scope, manual checklist and verification record |
| [`docs/CODE0_LOG.md`](docs/CODE0_LOG.md) | Code0 activity log |
| `/api/docs` | Interactive Swagger API documentation |

---

## Future improvements

- Active service health monitoring.
- Real-time updates with WebSockets.
- Email and Slack notifications.
- Multi-tenant team workspaces.
- Incident audit history.
- Token revocation and session management.
- Password reset and user administration.
- Dedicated incident timeline storage.
- Security headers on the Nginx container.

---

## Author

**Shaik Gouse Kareem**

GitHub: [@gousekareem](https://github.com/gousekareem) &nbsp;|&nbsp; Repository: [PulseBoard](https://github.com/gousekareem/PulseBoard)

<div align="center">

<sub>Built with React, Express, MongoDB and Node.js.</sub>

</div>
