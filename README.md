# TaskFlow: Professional MERN SaaS Task Tracker

![TaskFlow Hero Banner](docs/assets/taskflow_hero_banner.jpg)

TaskFlow is an enterprise-grade, high-performance task management SaaS platform built with the MERN stack. Designed with a dark-first aesthetic inspired by **Linear** and **Raycast**, TaskFlow features request-correlation tracing, database query memoization, optimistic UI transitions, and keyboard-driven flows.

---

## 🚀 Key Features

* **⌨️ Keyboard-Driven Workspaces**: Native shortcut binds (`N` to create, `Esc` to close, `/` to search) mapping directly to SaaS productivity behaviors.
* **🔗 Request-Correlation Logging**: Real-time correlation tracing utilizing Node's `AsyncLocalStorage` and Winston. Every request is assigned a UUID tag that is automatically injected across call stacks and output streams.
* **🛡️ Hardened Security Middlewares**: Hardened using Helmet HTTP header rules, NoSQL parameter insertion filters, and Express API rate throttlers.
* **🔄 Optimistic UI & Undo Actions**: Instantly mutates task arrays and counters, buffering deletion actions for 5 seconds to present a cancel/undo option before committing queries to the database.
* **⚡ Database-Level Queries**: Custom backend index structures with `.lean()` Mongoose reads, supporting search keywords and due-date status queries.
* **📊 Modern Data Visualizations**: Self-contained, responsive, animated SVG charts displaying tracking densities and task-completion ratios.

---

## 🎨 Technology Stack

| Domain | Tech | Role |
| :--- | :--- | :--- |
| **Frontend** | React (v19) | Component lifecycle and SPA routing rendering |
| **Styling** | Tailwind CSS | Utility-first glassmorphism branding colors mapping |
| **State** | React Context | Global API handlers, filters, and local caches |
| **Animations** | Framer Motion | Spring transitions and backdrop blur overlays |
| **Validation** | React Hook Form + Zod | Schema-based validation with live change loops |
| **Backend** | Express | Modular REST controller router |
| **Database** | MongoDB Atlas | Cloud database storing documents and index mappings |
| **ORM** | Mongoose | Data models validation schemas |
| **Logging** | Winston + Morgan | Trace-correlation streams formatting |

---

## 🏗️ System Architecture

The diagram below details the request flow and tracing architecture:

```mermaid
graph TD
    Client[React Client SPA] -->|Axios Calls| RateLimit[Rate Limiter Middleware]
    RateLimit -->|Validate Headers| TraceID[Request ID Middleware]
    TraceID -->|Assigns UUID| AsyncContext[(AsyncLocalStorage Context)]
    AsyncContext -->|Correlate Log| Controller[Express Controller Layer]
    Controller -->|Sanitize Inputs| Validator[express-validator Schema]
    Validator -->|Query DB| Mongoose[Mongoose Service ORM]
    Mongoose -->|Retrieve Documents| DB[(MongoDB Atlas Cloud)]
    
    Controller -->|Stream Log| Winston[Winston Structured Logger]
    Winston -->|Write Trace ID| Logs[(logs/combined.log)]
```

---

## 📂 Folder Structure

```text
tasktracker/
├── backend/
│   ├── src/
│   │   ├── config/           # Database connectors and environment exports
│   │   ├── constants/        # HTTP statuses and string maps
│   │   ├── controllers/      # Route request handler controllers
│   │   ├── middleware/       # Correlation ID generators, rate limits, error handlers
│   │   ├── models/           # Mongoose schemas and compound database indexes
│   │   ├── routes/           # Endpoint routers mapping (users/tasks)
│   │   ├── services/         # Optimized database operations
│   │   ├── utils/            # Winston log configurations and central error classes
│   │   └── validators/       # Request validations schemas
│   ├── render.yaml           # Deployment blueprint
│   └── package.json          # Node dependencies and scripts
│
└── frontend/
    ├── src/
    │   ├── components/       # Master Dashboard, Sidebar, Cards, modals
    │   ├── context/          # React Context managers (Tasks, Theme)
    │   ├── services/         # Axios handlers mapping API routes
    │   ├── utils/            # Relative dates and Notion-style classes
    │   └── main.jsx          # Bootstrap client file
    ├── vercel.json           # Routing fallbacks for Vercel
    └── package.json          # Vite compiling scripts and dependencies
```

---

## 🔌 API Documentation

All request parameters and responses are standardized. Operations include `X-Request-ID` tracking headers.

### Endpoints Cheat Sheet

| HTTP Method | Route | Parameter / Query | Payload Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/api/health` | None | None | Inspect database connectivity and system memory metrics. |
| **POST** | `/api/tasks` | None | `{ title, description, status, priority, dueDate }` | Create a new task owner bound to the request user ID. |
| **GET** | `/api/tasks` | `?page,limit,status,priority,dueDate,search,sortBy` | None | Retrieve user tasks matching active filters. |
| **GET** | `/api/tasks/:id` | `:id` (Task ID parameter) | None | Get specific task details. |
| **PUT** | `/api/tasks/:id` | `:id` (Task ID parameter) | `{ title, description, status, priority, dueDate }` | Modify task attributes. |
| **DELETE** | `/api/tasks/:id` | `:id` (Task ID parameter) | None | Delete task permanently. |

### Sorting Options
* `latest`: Newest created tasks first.
* `oldest`: Oldest created tasks first.
* `priority`: Custom priority weight index.
* `dueDate`: Due date ascending.
* `alphabetical`: Alphabetical ordering by title (A-Z).

### Due Date Filters
* `today`: Scheduled for the current calendar date.
* `week`: Scheduled within the next 7 calendar days.
* `overdue`: Due date is in the past, and status is not `Completed`.

---

## ⚙️ Environment Variables

### Backend Configuration (`/backend/.env`)
```ini
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.f3jvb5u.mongodb.net/tasktracker
CORS_ORIGIN=https://taskflow-app.vercel.app,http://localhost:5173
```

### Frontend Configuration (`/frontend/.env`)
```ini
VITE_API_URL=https://taskflow-api.onrender.com/api
```

---

## 🛠️ Installation & Setup

### 1. Backend Server Setup
```bash
cd backend
npm install
npm run dev
```

### 2. Frontend Client Setup
```bash
cd frontend
npm install
npm run dev
```

---

## 🚢 Production Deployment

### Frontend: Vercel
Vercel is pre-configured via [vercel.json](file:///D:/tasktracker/tasktracker/frontend/vercel.json) to handle directory rewrites back to `/index.html`, eliminating `404` routing bugs on page reloads.

### Backend: Render
Render services deploy instantly using the pre-configured [render.yaml](file:///D:/tasktracker/tasktracker/render.yaml) blueprint file at the root. Render reads the build directories, environment tags, and spin-up scripts automatically.

---

## 🔮 Future Roadmap

* **📊 Live WebSockets Synchronization**: Refactoring updates to execute live data push loops, keeping multi-user dashboards updated without polling.
* **🏷️ Customizable Color Tags**: Allowing users to attach personalized tags and tag groups to task cards.
* **👥 Workspace Collaborations**: Adding groups permissions scopes to support collaborative tasks assignments and comments.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.