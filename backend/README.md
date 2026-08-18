# Hostel Management System API

This is the Node.js/Express/PostgreSQL migration of the Flask backend. It preserves every Flask API path and business workflow, while using Sequelize, JWT authentication, bcrypt password hashes, validation, transactions, security middleware, and structured logging.

## Requirements

- Node.js 20 or later
- PostgreSQL 14 or later

## Installation

```bash
cd backend
npm install
```

Create a PostgreSQL database and update `DATABASE_URL` in `.env`:

```sql
CREATE DATABASE hostel_management;
```

Copy `.env.example` if `.env` has not been supplied, then replace both JWT secrets with long random values before deployment. `DATABASE_SSL=true` enables SSL for hosted PostgreSQL providers. Keep `DB_SYNC=true` only when creating a new schema; use the seed command as the controlled schema/bootstrap step in deployment.

## Commands

```bash
npm run dev
npm start
npm run seed
npm run check
```

The server startup performs an idempotent seed as the Flask app did. `npm run seed` is still the recommended initial bootstrap command.

Default warden (change immediately outside local development):

- Email: `warden@hostel.com`
- Password: `warden123A`

## Authentication

`POST /api/login` returns a short-lived `accessToken` for `Authorization: Bearer <token>` clients and also writes HTTP-only access/refresh cookies, allowing the existing credentialed frontend behavior to continue. Cookies are `Secure` in production and `SameSite=Strict`; they are `Lax` for local development. `POST /api/refresh` rotates both tokens. `POST /api/logout` clears both cookies.

All successful responses provide `{ success, message, data }`; the legacy top-level data fields are also retained for existing Flask frontend callers. Errors provide `{ success: false, message, error, errors }`.

## API routes preserved from Flask

| Area | Routes |
| --- | --- |
| Authentication | `POST /api/register`, `POST /api/login`, `POST /api/logout`, `GET /api/me` |
| Student | `GET /api/student/data`, `POST /api/student/request-room`, `/leave`, `/complaint`, `/pay-fee/:fid`, `/mess/skip`, `/mess/special`, `/mess/feedback`, `/request-exit` |
| Warden | `POST /api/warden/update-profile`, `/update-notes`, `/update-rules`, `GET /data`, `POST /approve-exit/:reqId`, `/allocate-room`, `/action/:type/:itemId` for `room`, `leave`, `complaint`, `special_meal`, `PUT|DELETE /student/:sid`, `POST /student/:sid/activate`, `/generate-fee`, `/auto-generate-fees`, `/mess/update-menu`, `DELETE /delete-student/:sid` |

`GET /api/health` and `POST /api/refresh` are additive operational/authentication endpoints.

## Data model and workflows

The PostgreSQL schema contains `users`, `system_settings`, `rooms`, `beds`, `room_requests`, `leave_requests`, `fees`, `complaints`, `mess_menus`, `meal_skips`, `special_meal_requests`, `food_feedback`, and `exit_requests`. It uses foreign keys, indexes, uniqueness constraints, cascading child cleanup, and a unique active bed assignment per student.

Important preserved behavior:

- Room changes vacate the old bed before assigning the approved request.
- Deactivation remembers a student’s former bed and activation restores it only if still available.
- Approved leave generates one automatic `All` meal skip per leave day without duplicates.
- Automatic fees generate room rent and calculate mess deductions from current-month meal skips.
- Exit approval and hard delete return the Flask-compatible `export_data` payload, clear the bed, and remove operational records.
- Settings, presence, menu, feedback, complaints, requests, and dashboard statistics preserve their original fields.

## Security and operations

Helmet, compression, CORS allowlisting, request-size limits, rate limits, parameterized Sequelize queries, bcrypt, JWT expiration, request validation, prototype-pollution rejection, centralized JSON errors, Morgan/Winston logging, and graceful shutdown are enabled. Log files are written under `logs/`; uploads are reserved under `uploads/` and are excluded from Git.

## Git

The included `.gitignore` excludes `node_modules`, `.env`, runtime logs, uploaded files, build output, and coverage. Initialize from the workspace root when ready:

```bash
git init
git add backend
git commit -m "Migrate Flask hostel backend to Express and PostgreSQL"
```
