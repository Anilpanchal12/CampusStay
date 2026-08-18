<div align="center">

# 🏨 HostelHub — Hostel Management System

**A full-stack platform for managing hostel students, rooms, fees, mess, leaves, and complaints — built for wardens and students alike.**

[![Node](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Express](https://img.shields.io/badge/Express-4.21-000000?logo=express&logoColor=white)](https://expressjs.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14%2B-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![License](https://img.shields.io/badge/License-MIT-lightgrey)](#-license)

</div>

---

## 📖 Overview

**HostelHub** is a two-role (Student / Warden) web application that digitizes day-to-day hostel operations — room allocation, fee tracking, mess management, leave and complaint handling, and student exit workflows. It was migrated from an original Flask backend to a modern **Express + PostgreSQL (Sequelize)** API, preserving every route and business rule while adding JWT auth, validation, rate limiting, and structured logging. The frontend is a **React 19 + Vite** single-page app with light/dark theming.

---

## ✨ Features

### 👨‍🎓 Student Portal
- 🛏️ Request a room / bed and track allocation status
- 💳 View and pay hostel & mess fees
- 🌴 Apply for leave and track approval status
- 🍽️ Skip meals, request special meals, and submit mess feedback
- 📢 Raise and track complaints
- 🚪 Submit hostel exit requests
- 🧾 View personal records and download exit report as PDF
- 👤 Manage profile details

### 🛡️ Warden Portal
- 🧑‍🤝‍🧑 Manage all students (activate/deactivate/delete)
- 🏠 Allocate & manage rooms and beds
- 💰 Generate and auto-generate fees, track payment status
- 🌴 Approve/reject leave & room-change requests
- 📢 Resolve student complaints
- 🍛 Update mess menu, handle special-meal requests
- ✅ Approve/reject student exit requests
- 📊 Dashboard with hostel-wide statistics & presence overview
- ⚙️ Configure hostel rules, notices, and system settings

### 🔐 Platform-wide
- JWT-based authentication (access + refresh tokens) with HTTP-only cookies
- Role-based access control (student / warden)
- Rate limiting, request validation & sanitization, Helmet security headers
- Centralized error handling with consistent API responses
- Winston + Morgan structured logging
- 🌗 Light/Dark theme toggle across the UI

---

## 🧰 Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, React Router 7, Vite 8, Bootstrap 5 + Bootstrap Icons, Axios |
| **Backend** | Node.js 20+, Express 4, Sequelize 6 |
| **Database** | PostgreSQL 14+ |
| **Auth & Security** | JWT, bcrypt, Helmet, CORS, express-rate-limit, express-validator |
| **Logging** | Winston, Morgan |
| **Testing** | Jest, Supertest |
| **Tooling** | Oxlint, Nodemon |

---

## 🏗️ Architecture

```
hostel/
├── backend/                 # Express REST API
│   ├── config/               → Database connection (Sequelize)
│   ├── controllers/          → Route handlers (auth, student, warden, fees, mess, leave...)
│   ├── middleware/           → Auth, roles, validation, rate limiting, error handling
│   ├── models/                → Sequelize models (User, Room, Bed, Fee, Complaint...)
│   ├── routes/                → Express routers per resource
│   ├── seed/                  → SQL schema, seed data & migrations
│   ├── services/              → Business logic (fees, mess, dates, seeding)
│   ├── utils/                 → Response helpers, logger, error classes
│   ├── validators/            → Request payload validation rules
│   └── tests/                 → Jest + Supertest integration tests
│
└── frontend/                 # React SPA
    └── src/
        ├── components/
        │   ├── common/         → Reusable UI (DataTable, Modal, Toast, StatusBadge...)
        │   ├── student/         → Student-facing feature views
        │   └── warden/          → Warden-facing feature views
        ├── context/            → Auth, Theme, Notification providers
        ├── hooks/              → useAuth, useFetch, useTheme, useNotification
        ├── layouts/            → Auth / Student / Warden shell layouts
        ├── pages/              → Landing, Login, Dashboards, 404
        ├── services/           → Axios-based API clients
        ├── styles/             → Global CSS, theme tokens, animations, utilities
        └── utils/               → Formatters, validators, constants, storage helpers
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 20.0.0
- **PostgreSQL** ≥ 14

### 1️⃣ Clone the repository

```bash
git clone <your-repo-url>
cd hostel
```

### 2️⃣ Set up the backend

```bash
cd backend
npm install
```

Create the database:

```sql
CREATE DATABASE hostel_management;
```

Create a `.env` file in `backend/` (see [Environment Variables](#-environment-variables) below), then run the initial seed:

```bash
npm run seed
npm run dev
```

The API starts on `http://localhost:5000` by default.

> **Default warden login** (change immediately in production)
> 📧 `warden@hostel.com` &nbsp;&nbsp;🔑 `warden123A`

### 3️⃣ Set up the frontend

```bash
cd ../frontend
npm install
npm run dev
```

The app runs on `http://localhost:3000` (Vite dev server) by default.

---

## ⚙️ Environment Variables

Create `backend/.env` with the following keys:

| Variable | Description | Default |
| --- | --- | --- |
| `DATABASE_URL` | PostgreSQL connection string | — *(required)* |
| `DATABASE_SSL` | Enable SSL for hosted Postgres providers | `false` |
| `DB_SYNC` | Auto-sync schema on boot (dev/schema-init only) | `false` |
| `PORT` | API server port | `5000` |
| `CORS_ORIGIN` | Comma-separated list of allowed origins | `http://localhost:3000` |
| `BCRYPT_ROUNDS` | Password hashing cost factor | `12` |
| `JWT secrets` | Access/refresh token signing secrets — use long random values | — *(required)* |
| `DB_POOL_MAX` / `DB_POOL_MIN` | Sequelize connection pool sizing | `10` / `0` |

---

## 📡 API Reference

All responses follow a consistent shape: `{ success, message, data }` on success and `{ success: false, message, error, errors }` on failure.

### 🔑 Authentication
| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/register` | Register a new student |
| `POST` | `/api/login` | Log in, receive access token + auth cookies |
| `POST` | `/api/refresh` | Rotate access/refresh tokens |
| `POST` | `/api/logout` | Clear session cookies |
| `GET` | `/api/me` | Get current authenticated user |

### 🎓 Student
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/student/data` | Fetch student dashboard data |
| `POST` | `/api/student/request-room` | Request a room/bed |
| `POST` | `/api/student/leave` | Apply for leave |
| `POST` | `/api/student/complaint` | File a complaint |
| `POST` | `/api/student/pay-fee/:fid` | Pay a fee |
| `POST` | `/api/student/mess/skip` | Skip a meal |
| `POST` | `/api/student/mess/special` | Request a special meal |
| `POST` | `/api/student/mess/feedback` | Submit mess feedback |
| `POST` | `/api/student/request-exit` | Request hostel exit |

### 🛡️ Warden
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/warden/data` | Fetch hostel-wide dashboard data |
| `POST` | `/api/warden/allocate-room` | Allocate a room/bed to a student |
| `POST` | `/api/warden/action/:type/:itemId` | Approve/reject room, leave, complaint, or special-meal requests |
| `POST` | `/api/warden/approve-exit/:reqId` | Approve a student's exit |
| `PUT/DELETE` | `/api/warden/student/:sid` | Update or remove a student |
| `POST` | `/api/warden/student/:sid/activate` | Reactivate a student |
| `POST` | `/api/warden/generate-fee` / `/auto-generate-fees` | Generate fees |
| `POST` | `/api/warden/mess/update-menu` | Update the mess menu |
| `POST` | `/api/warden/update-profile` / `/update-notes` / `/update-rules` | Manage warden profile & hostel settings |

### ❤️ Operational
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |

---

## 🗄️ Data Model

Core PostgreSQL tables: `users`, `system_settings`, `rooms`, `beds`, `room_requests`, `leave_requests`, `fees`, `complaints`, `mess_menus`, `meal_skips`, `special_meal_requests`, `food_feedback`, `exit_requests`.

Key business rules enforced at the service layer:
- 🔁 A room change vacates the old bed before assigning the newly approved one
- 🛏️ Deactivating a student remembers their bed; reactivating restores it if still free
- 🍽️ Approved leave auto-generates one `All`-meal skip per leave day (no duplicates)
- 🧾 Auto fee generation calculates room rent and mess deductions from that month's meal skips
- 📤 Exit approval / hard delete return a full export payload and clean up all operational records

---

## 🧪 Testing

```bash
cd backend
npm test          # Jest + Supertest, run in-band
npm run test:watch
```

---

## 🔒 Security Highlights

- Helmet HTTP security headers & response compression
- CORS allowlisting with credentialed cookie support
- JWT access + refresh tokens (HTTP-only, `Secure` in production, `SameSite=Strict`)
- bcrypt password hashing (configurable cost factor)
- express-rate-limit on API routes
- Request payload validation & prototype-pollution protection
- Centralized error handling with structured JSON errors
- Winston/Morgan logging to `logs/`

---

## 🗺️ Roadmap Ideas

- [ ] Email/SMS notifications for leave & fee status
- [ ] Payment gateway integration
- [ ] Mobile-responsive PWA support
- [ ] Multi-hostel / multi-warden support

---

## 📄 License

This project is licensed under the **MIT License**. Feel free to use, modify, and distribute it.

---

<div align="center">

Made with ❤️ for smarter hostel management

</div>