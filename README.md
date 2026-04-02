# Finance Data Processing and Access Control REST API

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Node](https://img.shields.io/badge/node_version->=18-brightgreen.svg)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15%2B-blue)
![Architecture](https://img.shields.io/badge/architecture-REST-orange)

A production-ready REST API backend engineered for recording, retrieving, and analyzing granular financial data. The platform incorporates deep security modules, strict request validations, native search/pagination engines, and strict Role-Based Access Control (RBAC).

## 🚀 Key Features
- **Complex Query Processing**: Comprehensive filtering (`type`, `category`, `from`, `to`), dynamic pagination (`page`, `limit`), and full-text PostgreSQL `ILIKE` search capabilities (`?q=`).
- **PostgreSQL Analytics Engine**: Dashboard operations compute metrics entirely native to the database (using `DATE_TRUNC`, conditional string aggregations, etc.) ensuring O(1) transfer latencies.
- **Role-Based Policies (RBAC)**: Deep authorization handling distinct powers seamlessly across `viewer`, `analyst`, and `admin` tokens.
- **Precision Auditing**: Graceful soft-deletions on all entries, securing data referential integrity dynamically.

## 🛠️ Tech Stack & Architecture
This platform completely conforms to a **Feature-Based Module Folder Structure**: the application is grouped fundamentally by its logical domain capabilities rather than raw structural files.

*   **Runtime:** Node.js > 18.x with `express` natively.
*   **Database:** Pure `pg` wrapper connection against an actively running **PostgreSQL** instance. No ORMs were utilized in order to natively preserve analytics control mechanisms!
*   **Authentication:** Zero-trust architecture utilizing standard `jsonwebtoken` combined securely with `bcryptjs`.
*   **Payload Interception:** Highly secure dynamic schema protections verified using the `zod` module on parameters, queries, and HTTP bodies.

---

## 💻 Quick Start & Setup

### 1. Installation
Clone the repository and install all strict package dependencies.
```bash
npm install
```

### 2. Environment Variables
Setup your `.env` configuration mirroring local settings parameters:
```bash
cp .env.example .env
```
Ensure that `DB_USER`, `DB_PASSWORD`, and `DB_NAME` correctly aim at your PostgreSQL client. You must create the master database instance natively in postgres prior directly.

### 3. Database Initialization & Seeding
Once the configuration is resolved, jumpstart your initial application seeds cleanly. This automatically formats tables properly and injects standard sample data.

```bash
npm run seed
```

### 4. Running the Server 
Spin up the standard continuous Node environment using local daemon watches via Nodemon.

```bash
npm run dev
```

### 5. Testing with Postman
A pre-configured Postman Collection is included natively in the project under `postman/Finance API.postman_collection.json`. 
- Open Postman and click **Import**.
- Drag in the `Finance API.postman_collection.json` file.
- In Postman, ensure you configure an Environment variable `base_url` pointing to `localhost:3000/api`.
- Run the pre-built requests to explore the authentication flows, transaction schemas, and dashboard outputs instantly!

---

## 🔐 Role-Based Permissions Checklist

*   **`viewer`**: Extremely limited access. Bound completely to querying (`GET`) the `transactions` tables alongside deep metric summaries inside `/api/dashboard`. Rejects mutations.
*   **`analyst`**: Expands on Viewer. Gains access to safely manipulate standard accounting mechanisms executing implementations into `POST` & `PATCH` `/transactions`.
*   **`admin`**: System God-Mode. Authorizes final permanent `DELETE` soft-flags on transactions, and executes strict lifecycle mechanisms across `/users`.

---

## 📡 Essential Endpoints & Documentation

### Authentication Module
| Method | Endpoint | Description | Role |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new user account | Public |
| `POST` | `/api/auth/login` | Attain authentication JWT Payload | Public |
| `GET` | `/api/auth/me` | Verification trace of session | Logged In |

### Users Core
| Method | Endpoint | Description | Role |
|---|---|---|---|
| `GET` | `/api/users?page=1&limit=10` | Cursor list mapping out users | Admin |
| `GET` | `/api/users/:id` | Singular account resolution query | Admin |
| `PATCH` | `/api/users/:id` | Updates user parameters & access | Admin |
| `DELETE`| `/api/users/:id` | Hard-toggles soft user deactivations | Admin |

### Transactions Engine
_Features dynamic query strings: `?type=`, `?category=`, `?from=`, `?to=`, `?q=`, `?limit=`, `?page=`_

| Method | Endpoint | Description | Role |
|---|---|---|---|
| `GET` | `/api/transactions`| Complex data resolutions | Any |
| `POST` | `/api/transactions` | Append new financial instance | Analyst, Admin |
| `PATCH` | `/api/transactions/:id`| Safely re-calibrate fields | Analyst, Admin |
| `DELETE`| `/api/transactions/:id`| Soft delete instances | Admin |

#### Supported Filters (`GET /api/transactions`)
- **`type`**: Narrow strictly by `income` or `expense`.
- **`category`**: Exact-match filter via category string (e.g. `?category=Groceries`).
- **`from` / `to`**: Date boundaries formatting `YYYY-MM-DD`.
- **`q`**: Full-text wildcard search scanning across both descriptions and categories.
- **`page` / `limit`**: Offset cursor pagination controls.

### Analytics Dashboard
_All analytics engines depend on explicit database aggregates via backend hooks. Does not compute manually._

| Method | Endpoint | Description | Role |
|---|---|---|---|
| `GET` | `/api/dashboard/summary` | Wide metric income/expense scope | Any |
| `GET` | `/api/dashboard/by-category` | Sum aggregates grouped categorically | Any |
| `GET` | `/api/dashboard/trends` | Dynamic arrays tracing velocity | Any |
| `GET` | `/api/dashboard/recent` | Small scoped trace retrieval | Any |

---

## 💡 System Design Notes & Assumptions
- **Zod Data Validation Hooks:** Due to express architectural designs, query variables `req.query` inherently behave as protected properties in modern `express` ecosystems. Instead of completely overriding variables via `schema.parse`, Zod seamlessly injects parsed results backwards into the object utilizing `Object.assign`.
- **Sequential Integer Identifiers:** Despite UUID constraints strictly executing more securely against horizontal scaling architecture structures, standard `SERIAL` increment identifiers have been preferred dynamically for ease of manual testing natively. Everything integrates against strict integers gracefully.