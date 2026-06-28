# Task Tracker Backend

A production-ready, highly scalable, and clean Express.js backend scaffold for a Task Tracker web application. Built with Node.js, Express, MongoDB, and Mongoose using modern ES Modules.

---

## Architecture Overview

This backend is designed with scalability, security, and separation of concerns in mind. It uses a **Controller-Service-Model** pattern:

* **Entry Points**: `server.js` manages application bootstrap, database connections, and process events. `app.js` builds the Express instance and registers global middlewares.
* **Controllers**: Receive requests, call appropriate service layers, and format API responses.
* **Services**: Contain business logic and orchestrate data transactions.
* **Models**: Define data schemas and interaction structures via Mongoose.
* **Validators**: Validate inputs before controllers execute to guarantee data safety.
* **Middlewares**: Encapsulate custom request lifecycle logic like logging, request schema parsing, and global error filtering.

---

## Project Structure

```text
backend/
├── src/
│   ├── config/          # Environment configuration & DB connectors
│   ├── constants/       # Global constants, statuses, and strings
│   ├── controllers/     # Route controller endpoints (request handlers)
│   ├── middleware/      # Global Express middlewares (error handlers, validation hooks)
│   ├── models/          # Mongoose database models
│   ├── routes/          # Express API route mapping
│   ├── services/        # Business logic layer (interacts with models)
│   ├── utils/           # Utilities (structured logger, custom API error, success wrappers)
│   ├── validators/      # Business schema inputs checkers
│   ├── app.js           # Express app setup and middleware configuration
│   └── server.js        # Server bootstrap, MongoDB connection, & signal listeners
├── .env.example         # Example configuration properties
├── .env                 # Local variables (gitignored)
├── .gitignore           # File paths excluded from Git
├── .prettierrc          # Prettier formatting rule definition
├── docker-compose.yml   # Docker compose configuration for running MongoDB locally
├── eslint.config.js     # ESLint Flat Config rule definition
├── package.json         # Scripts and package manifests
└── README.md            # Scaffold document details
```

---

## Installation & Getting Started

### Prerequisites
* [Node.js](https://nodejs.org/) (v18+ recommended)
* [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for local database)

### Setup Steps

1. **Clone & Navigate**
   ```bash
   cd backend
   ```

2. **Spin Up Local MongoDB**
   Start the pre-configured local database using Docker:
   ```bash
   docker-compose up -d
   ```

3. **Install Dependencies**
   ```bash
   npm install
   ```

4. **Environment Configuration**
   Copy the example environment file and adjust variables if necessary:
   ```bash
   cp .env.example .env
   ```

5. **Start Development Server**
   ```bash
   npm run dev
   ```
   The API will be available at [http://localhost:5000](http://localhost:5000).

---

## Available Scripts

In the project directory, you can run:

* `npm start`: Runs the app in production mode.
* `npm run dev`: Runs the app in development mode using `nodemon`.
* `npm run lint`: Analyzes source files using ESLint.
* `npm run lint:fix`: Analyzes and auto-fixes source files using ESLint.
* `npm run format`: Standardizes code formatting with Prettier.

---

## Key Scaffolding Implementations

1. **Security**: Integrated with `helmet` for HTTP headers security and standard CORS validation.
2. **Robust Error Handling**: Standardized `ApiError` class, asynchronous route wrapping using `catchAsync`, and centralized formatting via the global `errorHandler` middleware.
3. **Structured Request Logging**: Configured Morgan logger depending on current `NODE_ENV`.
4. **Graceful Shutdown**: Automatically closes server and Mongoose db connections when receiving `SIGTERM` / `SIGINT` signals or encountering unexpected crashes.
5. **Robust Health Check**: Includes a `/api/v1/health` endpoint yielding uptime, MongoDB state, and server memory telemetry.
