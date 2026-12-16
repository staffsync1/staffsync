# StaffSync – Human Resource Management System (HRMS)

A centralized, role-based web application for managing employees, attendance, leave, payroll, departments, work shifts, performance reviews, notifications, and announcements.

Built with the **MERN stack**: MongoDB + Mongoose, Express.js, React 18 (Vite), Node.js.

---

## ✨ Features

| Module | Description |
|---|---|
| 🔐 Authentication | JWT auth, bcrypt password hashing, profile update, password change |
| 👥 Role-Based Access | 4 roles — **Admin, HR, Manager, Employee** — enforced server-side (`protect` + `authorize` middleware) |
| 🧑‍💼 Employee Management | CRUD, auto-generated IDs (`EMP-0001`), avatar upload, search/filter/pagination |
| 🏢 Departments | Create/edit/delete, employee assignment, head count |
| 📅 Attendance | Daily check-in/check-out, late detection (after 09:30), one record per day, team/org views |
| 🏖️ Leave Workflow | Apply → approve/reject (with comment) → cancel; leave balances; overlap + entitlement checks |
| 💰 Payroll | Generate monthly payslips, allowances/deductions, net-pay math, draft → processed → paid flow |
| 🕐 Shifts | Shift definitions (times + work days) and employee assignments |
| 📈 Performance | 5-category 1–5 ratings, overall score, strengths/improvements, draft → shared → completed |
| 📇 Directory | Searchable active-employee directory with department filter |
| 🔔 Notifications | In-app bell with unread badge, triggered by leave/payroll/announcements/reviews |
| 📣 Announcements | Audience targeting (all / department / team), priority levels |
| 📊 Dashboards | Separate dashboards for Employee, Manager, HR/Admin with MongoDB aggregations |
| 📑 Reports | Headcount, attendance, leave, payroll, performance reports with charts + print |
| 🌐 External APIs | Public holidays (nager.at), currency converter (er-api.com), daily quote (quotable.io) |

---

## 🚀 Quick Start

### Prerequisites
- **Node.js 18+**
- MongoDB is **optional** — if `mongodb://localhost:27017` isn't reachable, the app automatically starts a local persistent MongoDB via `mongodb-memory-server` (data saved in `server/.mongo-data/`).

### 1. Install dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 2. Environment files (already included)
**server/.env**
```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/staffsync
JWT_SECRET=staffsync_dev_secret_change_in_production
CLIENT_URL=http://localhost:5173
```
**client/.env**
```
VITE_API_URL=http://localhost:5000/api
```

### 3. Seed demo data (recommended)
```bash
cd server
npm run seed
```

### 4. Run the app (two terminals)
```bash
# Terminal 1 — backend (http://localhost:5000)
cd server && npm run dev

# Terminal 2 — frontend (http://localhost:5173)
cd client && npm run dev
```

### 👤 Demo Accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@staffsync.com` | `admin123` |
| HR | `hr@staffsync.com` | `hr12345` |
| Manager | `manager@staffsync.com` | `manager123` |
| Employee | `emp1@staffsync.com` | `employee123` |

### 5. Lint (optional)
```bash
cd client
npm run lint        # ESLint (react + react-hooks), zero warnings tolerated
```

---

## 🌐 Go Live (public link)

Deploy StaffSync so **anyone** can open it via a shareable URL (and search engines can find it):

```bash
# 1. Push to GitHub, 2. Connect to Render, 3. Attach MongoDB Atlas
```

Step-by-step: **[DEPLOY.md](DEPLOY.md)** — includes Atlas setup, Render blueprint (`render.yaml` included), demo-data seeding, SEO notes and troubleshooting.

---

## 📸 Screenshots

| Login | Admin Dashboard |
|---|---|
| ![Login](docs/screenshots/login.jpg) | ![Admin Dashboard](docs/screenshots/dashboard-admin.jpg) |

| Employees | Leave Approvals | Reports |
|---|---|---|
| ![Employees](docs/screenshots/employees.jpg) | ![Leave Approvals](docs/screenshots/leave-approvals.jpg) | ![Reports](docs/screenshots/reports.jpg) |

---

## 📁 Project Structure

```
clover/
├── client/                      # React 18 + Vite + Tailwind CSS
│   ├── src/
│   │   ├── components/          # Reusable UI (Table, Modal, Badge, RoleRoute...)
│   │   │   └── widgets/         # External API widgets (quote, holidays, currency)
│   │   ├── context/             # AuthContext (JWT session)
│   │   ├── layouts/             # DashboardLayout (navbar + sidebar)
│   │   ├── pages/               # 21 pages (auth, self-service, management, reports)
│   │   ├── services/            # api.js (axios + token interceptor), external.js
│   │   └── App.jsx              # Route tree with ProtectedRoute + RoleRoute
│   └── vite.config.js
└── server/                      # Node.js + Express + Mongoose (ESM)
    ├── config/db.js             # Mongo connection w/ memory-server fallback
    ├── controllers/             # 13 controllers (auth, users, employees, ...)
    ├── middleware/              # protect (JWT), authorize (roles), error handler
    ├── models/                  # 11 schemas + indexes
    ├── routes/                  # 13 routers mounted in app.js
    ├── seeder.js                # Demo data (npm run seed)
    ├── utils/                   # token, notifications, payroll/day calculations
    └── uploads/                 # Uploaded avatars
```

---

## 🔌 API Overview

Base URL: `http://localhost:5000/api` — all private endpoints require `Authorization: Bearer <token>`.
Response envelope: `{ success, message, data }`.

| Group | Endpoints | Access |
|---|---|---|
| `/auth` | `POST register`, `POST login`, `GET me`, `PUT profile`, `PUT password` | public / any |
| `/users` | list, get, `PUT :id/role`, `PUT :id/status`, `DELETE :id` | admin |
| `/employees` | CRUD, `GET me`, `POST :id/avatar` | hr/admin (CRUD), manager (read) |
| `/departments` | CRUD + `PUT :id/assign` | hr/admin (write), all (read) |
| `/attendance` | `POST check-in`, `POST check-out`, `GET today`, `GET me`, list/create/update | self (any), manage (hr/admin) |
| `/leaves` | `POST`, `GET me`, `GET pending`, `PUT approve/reject/cancel`, `GET :employeeId` | self + approvers |
| `/payroll` | list, `GET me`, CRUD, `PUT :id/status`, `GET summary` | hr/admin (write), self (own payslips) |
| `/shifts` | CRUD + `POST assign`, `DELETE assignments/:id`, `GET me` | hr/admin/manager |
| `/performance` | CRUD + `GET me` | hr/admin/manager (write), self (read own) |
| `/notifications` | list, `unread-count`, `:id/read`, `read-all`, delete | any |
| `/announcements` | list/create/update/delete | any (read), hr/manager/admin (write) |
| `/directory` | `GET` with search/filter | any |
| `/stats` | `GET dashboard` (role-aware), `GET reports/:type` | any / management |

Full endpoint tables and data models: see **PRD** (`StaffSync-PRD.md`).

---

## 🔒 Security Design

- Passwords hashed with **bcryptjs** (10 salt rounds).
- **JWT** (30-day expiry) verified on every private route; inactive accounts are blocked.
- Roles are always read from the **database**, never trusted from the client.
- `authorize(...roles)` returns `403` for unauthorized roles.
- Validation: enums, ObjectId casts, unique indexes (email, employeeId, attendance per day, payroll per month).
- CORS restricted to `CLIENT_URL`; no stack traces leaked in production.

---

## 🧪 Testing Checklist

**Backend (Postman)**
- Register → login → `/auth/me` works; bad credentials → 401; missing token → 401; employee calling `/users` → 403
- Double check-in same day → 400; check-out without check-in → 400
- Leave: apply → pending → approve → notification created; entitlement/overlap violations → 400
- Payroll: net = base + allowances − deductions; employee can only read own payslips

**Frontend**
- Unauthenticated → redirected to `/login`; forbidden role → Access Denied screen
- Sidebar shows only permitted links per role
- Responsive at 360 / 768 / 1440 px; loading, empty and error states everywhere
- External widgets degrade gracefully when offline

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite 5, Tailwind CSS 3, React Router v6, Axios, Lucide icons |
| Backend | Node.js, Express 4, ES Modules |
| Database | MongoDB, Mongoose 8 (+ mongodb-memory-server fallback) |
| Auth | JSON Web Tokens, bcryptjs |
| Uploads | Multer (avatar images) |
