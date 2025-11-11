# Customer Account Management Application

A full-stack customer account management system built with React, Node.js, TypeScript, and PostgreSQL. This application follows clean architecture principles with separation of concerns, proper error handling, and comprehensive type safety.

## Architecture Overview

- **Frontend**: React + TypeScript with Vite
  - Presentation/Logic component separation
  - Material-UI for modern UI components
  - React Hook Form + Zod for form validation
  - Custom hooks for data fetching and mutations
  - Toast notifications and loading states

- **Backend**: Node.js + Express + TypeScript
  - Repository pattern for data access
  - Service layer for business logic
  - Controller layer for HTTP handling
  - Express-validator for request validation
  - Comprehensive error handling middleware

- **Database**: PostgreSQL
  - Knex.js for migrations and query building
  - Connection pooling for performance
  - Proper indexes for query optimization
  - UUID primary keys

## Features

- ✅ Display list of all customer accounts
- ✅ View individual customer details in modal
- ✅ Create new customer accounts
- ✅ Update existing customer accounts
- ✅ Delete customer accounts with confirmation
- ✅ Form validation with error messages
- ✅ Loading states and error handling
- ✅ Responsive UI with Material-UI
- ✅ Type-safe codebase (TypeScript)
- ✅ Dockerized application

## Prerequisites

- **Docker Setup**: Docker and Docker Compose
- **Manual Setup**: Node.js 20+ and PostgreSQL 15+

---

## Quick Start Guide

Choose your preferred method to get started:

| Method | Best For | Setup Time |
|--------|----------|------------|
| [Docker - Development Mode](#docker-development-mode) | Active development with hot-reloading | ~5 minutes |
| [Docker - Production Mode](#docker-production-mode) | Testing production builds | ~5 minutes |
| [Manual Setup](#manual-setup-without-docker) | Development without Docker | ~10 minutes |

---

## How to Run the Application

### 🐳 Docker Setup (Recommended)

Docker setup is the easiest way to run the application as it handles all dependencies and configurations automatically.

#### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd ADSoftware
```

#### Step 2: Configure Environment Variables (Optional)

For custom configuration, create `.env` files from the examples:

**Backend** (`backend/.env`):
```bash
cp backend/.env.example backend/.env
```
Edit `backend/.env` if needed. For Docker dev mode, keep `DB_HOST=postgres`.

**Frontend** (`frontend/.env`):
```bash
cp frontend/.env.example frontend/.env
```
Edit `frontend/.env` if needed (default: `VITE_API_BASE_URL=http://localhost:3001`).

**Quick setup (copy both at once):**
```bash
cp backend/.env.example backend/.env && cp frontend/.env.example frontend/.env
```

#### Step 3: Choose Your Docker Mode

We have **two Docker Compose files** for different purposes:

| File | Purpose | Use Case |
|------|---------|----------|
| `docker-compose.dev.yml` | Development with hot-reloading | Active development |
| `docker-compose.yml` | Production-like build | Testing production builds |

---

### Docker Development Mode

**File:** `docker-compose.dev.yml`  
**Best for:** Active development with hot-reloading and instant updates

#### Start Development Environment

```bash
# First time: build images
docker-compose -f docker-compose.dev.yml up --build

# Subsequent starts: no rebuild needed
docker-compose -f docker-compose.dev.yml up
```

#### Access the Application

- **Frontend**: http://localhost:5173 (Vite dev server with Hot Module Replacement)
- **Backend API**: http://localhost:3001 (auto-reloads on file changes)
- **Backend Health Check**: http://localhost:3001/health
- **Swagger API Docs**: http://localhost:3001/api-docs (see [Swagger Documentation](#swagger-api-documentation))
- **Database**: localhost:5432

#### Development Mode Benefits

- ✅ **No rebuild needed** - changes reflect immediately
- ✅ **Hot Module Replacement** - frontend updates instantly
- ✅ **Auto-reload** - backend restarts on file changes
- ✅ **Volume mounts** - source code mounted for live editing
- ✅ **Same Docker environment** as production

#### Stop Development Environment

```bash
docker-compose -f docker-compose.dev.yml down
```

**To remove volumes (database data):**
```bash
docker-compose -f docker-compose.dev.yml down -v
```

---

### Docker Production Mode

**File:** `docker-compose.yml`  
**Best for:** Testing production builds and deployment verification

#### Start Production Environment

```bash
# Build and start all services (database, backend, frontend)
docker-compose up -d --build
```

This command will:
- Pull PostgreSQL image
- Build backend and frontend Docker images
- Start PostgreSQL database
- Run database migrations automatically
- Start backend server
- Start frontend server

#### Access the Application

- **Frontend**: http://localhost (port 80)
- **Backend API**: http://localhost:3001
- **Backend Health Check**: http://localhost:3001/health
- **Swagger API Docs**: http://localhost:3001/api-docs (see [Swagger Documentation](#swagger-api-documentation))
- **Database**: localhost:5432

#### Verify Services are Running

```bash
# Check service status
docker-compose ps

# Check backend logs
docker-compose logs backend

# Check frontend logs
docker-compose logs frontend

# Check all logs
docker-compose logs -f
```

#### Stop Production Environment

```bash
docker-compose down
```

**To remove volumes (database data):**
```bash
docker-compose down -v
```

**Note:** The Docker setup automatically:
- Creates PostgreSQL database
- Runs database migrations on backend startup
- Builds and starts the backend server
- Builds and serves the frontend

---

### Manual Setup (Without Docker)

If you prefer to run the application without Docker, follow these steps:

#### Step 1: Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `backend/.env` with your database credentials:
   ```env
   PORT=3001
   NODE_ENV=development
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=customer_accounts_db
   DB_USER=postgres
   DB_PASSWORD=postgres
   DB_POOL_MIN=2
   DB_POOL_MAX=10
   ```

4. **Set up PostgreSQL database**
   ```bash
   # Create database
   createdb customer_accounts_db
   ```

5. **Run database migrations** (See [Database Setup/Migration Steps](#database-setupmigration-steps) section below)
   ```bash
   npm run migrate
   ```

6. **Start the backend server**
   ```bash
   # Development mode (with auto-reload)
   npm run dev

   # Production mode
   npm run build
   npm start
   ```

The backend will start on `http://localhost:3001` (or the port specified in `.env`).

#### Step 2: Frontend Setup

1. **Navigate to frontend directory** (in a new terminal)
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `frontend/.env` file:
   ```env
   VITE_API_BASE_URL=http://localhost:3001
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Access the application**
   - **Frontend**: http://localhost:5173
   - **Backend API**: http://localhost:3001
   - **Backend Health Check**: http://localhost:3001/health
   - **Swagger API Documentation**: http://localhost:3001/api-docs (see [Swagger Documentation](#swagger-api-documentation))

6. **Build for production** (optional)
   ```bash
   npm run build
   npm run preview
   ```

#### Quick Reference: Manual Setup Commands

```bash
# Terminal 1: Start Backend
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials
createdb customer_accounts_db
npm run migrate
npm run dev

# Terminal 2: Start Frontend
cd frontend
npm install
cp .env.example .env
npm run dev
```

---

## Database Setup/Migration Steps

This section covers all database-related operations including initial setup, running migrations, creating new migrations, and managing the database.

### Step 1: Initial Database Setup

**With Docker:**
The database is automatically created and migrations run when you start Docker containers. No manual setup needed.

**Manual Setup:**
1. **Create PostgreSQL database:**
   ```bash
   createdb customer_accounts_db
   ```

2. **Run initial migrations:**
   ```bash
   cd backend
   npm run migrate
   ```

### Step 2: Running Migrations

Migrations are used to create and update database schema. Run migrations after pulling new changes or when setting up the database.

**With Docker:**
```bash
# Run migrations in the running backend container
docker-compose exec backend npm run migrate

# Or run migrations in a one-off container (if backend isn't running)
docker-compose run --rm backend npm run migrate
```

**Manual Setup:**
```bash
cd backend
npm run migrate
```

**Note:** Migrations run automatically when starting Docker containers in production mode.

### Step 3: Creating New Migrations

When you need to modify the database schema, create a new migration file.

**With Docker:**
```bash
docker-compose exec backend npm run migrate:make migration_name
```

**Manual Setup:**
```bash
cd backend
npm run migrate:make migration_name
```

**Example:**
```bash
# Creates a new migration file in backend/src/migrations/
npm run migrate:make add_customer_notes_column
```

After creating the migration file, edit it to add your schema changes, then run the migration using Step 2 above.

### Step 4: Rolling Back Migrations

If you need to undo the last migration:

**With Docker:**
```bash
docker-compose exec backend npm run migrate:rollback
```

**Manual Setup:**
```bash
cd backend
npm run migrate:rollback
```

### Step 5: Accessing Database Directly

You can access the PostgreSQL database directly for debugging or manual queries.

**With Docker:**
```bash
# Connect to PostgreSQL interactive shell
docker-compose exec postgres psql -U postgres -d customer_accounts_db

# Run a single SQL query
docker-compose exec postgres psql -U postgres -d customer_accounts_db -c "SELECT * FROM customer_accounts;"

# List all tables
docker-compose exec postgres psql -U postgres -d customer_accounts_db -c "\dt"

# View table structure
docker-compose exec postgres psql -U postgres -d customer_accounts_db -c "\d customer_accounts"
```

**Manual Setup:**
```bash
# Connect to PostgreSQL
psql -U postgres -d customer_accounts_db

# Or using connection string
psql postgresql://postgres:postgres@localhost:5432/customer_accounts_db
```

### Migration Best Practices

- ✅ Always create a new migration for schema changes (don't edit existing migrations)
- ✅ Test migrations in development before applying to production
- ✅ Review migration files before running them
- ✅ Keep migrations focused on a single change when possible
- ✅ Use descriptive migration names (e.g., `add_email_index_to_customers`)

---

## Swagger API Documentation

### 🚀 Interactive API Documentation

The API includes comprehensive Swagger/OpenAPI documentation that provides an interactive interface for testing and exploring all endpoints.

### How to Access Swagger

Swagger is automatically available when the backend server is running. The URL depends on your setup:

#### Docker Development Mode
- **Swagger UI**: http://localhost:3001/api-docs
- **Health Check**: http://localhost:3001/health
- **API Base URL**: http://localhost:3001/api

#### Docker Production Mode
- **Swagger UI**: http://localhost:3001/api-docs
- **Health Check**: http://localhost:3001/health
- **API Base URL**: http://localhost:3001/api

#### Manual Setup
- **Swagger UI**: http://localhost:3001/api-docs (or your configured PORT)
- **Health Check**: http://localhost:3001/health
- **API Base URL**: http://localhost:3001/api

### Quick Start Guide

1. **Start the backend server** (using any method above)

2. **Open Swagger UI in your browser:**
   ```
   http://localhost:3001/api-docs
   ```

3. **Explore and test endpoints:**
   - Browse available endpoints in the Swagger UI
   - Click "Try it out" on any endpoint
   - Fill in request parameters and execute
   - View the response directly in the interface

### Swagger Features

The Swagger documentation provides:
- ✅ **Interactive API Testing** - Test endpoints directly from the browser
- ✅ **Complete Endpoint Descriptions** - Detailed documentation for all endpoints
- ✅ **Request/Response Schemas** - Full schema definitions with examples
- ✅ **Try-It-Out Functionality** - Execute API calls and see responses in real-time
- ✅ **Error Response Documentation** - Complete error response formats
- ✅ **OpenAPI 3.0 Specification** - Standard-compliant API documentation

### Troubleshooting

If Swagger is not accessible:
- Ensure the backend server is running
- Check the backend logs for any errors
- Verify the port matches your configuration (default: 3001)
- Check firewall/network settings

### API Base URL

The API base URL depends on your setup:

- **Docker (Dev/Prod)**: `http://localhost:3001/api`
- **Manual Setup**: `http://localhost:3001/api` (default port, configurable via `PORT` in `backend/.env`)

**Note:** The default port is 3001. You can change it by setting the `PORT` environment variable in `backend/.env` file. When using Docker, the port is configured in `docker-compose.yml` or `docker-compose.dev.yml`.

### Endpoints

#### Get All Customers
```
GET /api/customers
```
**Response:**
```json
{
  "data": [
    {
      "account_id": "uuid",
      "first_name": "John",
      "last_name": "Doe",
      "email": "john.doe@example.com",
      "phone_number": "+1234567890",
      "address": "123 Main St",
      "city": "New York",
      "state": "NY",
      "country": "USA",
      "date_created": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

#### Get Customer by ID
```
GET /api/customers/:id
```

#### Create Customer
```
POST /api/customers
Content-Type: application/json

{
  "first_name": "John",
  "last_name": "Doe",
  "email": "john.doe@example.com",
  "phone_number": "+1234567890",
  "address": "123 Main St",
  "city": "New York",
  "state": "NY",
  "country": "USA"
}
```

**Required fields:** `first_name`, `last_name`, `email`

#### Update Customer
```
PUT /api/customers/:id
Content-Type: application/json

{
  "first_name": "Jane",
  "last_name": "Doe"
}
```

#### Delete Customer
```
DELETE /api/customers/:id
```

### Error Responses

All errors follow this format:
```json
{
  "error": {
    "message": "Error message",
    "code": "ERROR_CODE",
    "statusCode": 400
  }
}
```

## Project Structure

```
ADSoftware/
├── backend/
│   ├── src/
│   │   ├── config/          # Database and app configuration
│   │   ├── controllers/      # Route handlers
│   │   ├── services/         # Business logic layer
│   │   ├── repositories/    # Data access layer
│   │   ├── models/          # TypeScript interfaces
│   │   ├── middleware/      # Express middleware
│   │   ├── migrations/       # Database migrations
│   │   └── server.ts        # Express server setup
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── presentation/  # UI-only components
│   │   │   └── logic/         # Container components
│   │   ├── hooks/             # Custom React hooks
│   │   ├── services/          # API service layer
│   │   ├── types/             # TypeScript types
│   │   ├── utils/             # Utility functions
│   │   └── App.tsx
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Development Workflow

### Option 1: Docker Development Mode (Hot Reloading)

For development with hot-reloading **without rebuilding** Docker images:

```bash
# Start development environment with hot-reloading
docker-compose -f docker-compose.dev.yml up

# Access:
# - Frontend: http://localhost:5173 (Vite dev server with HMR)
# - Backend: http://localhost:3001 (auto-reloads on file changes)
# - Database: localhost:5432
```

**Benefits:**
- ✅ No rebuild needed - changes reflect immediately
- ✅ Hot Module Replacement (HMR) for frontend
- ✅ Auto-reload for backend
- ✅ Same Docker environment as production

**Note:** First time setup still requires building:
```bash
docker-compose -f docker-compose.dev.yml up --build
```

### Option 2: Local Development (No Docker)

Run services locally for fastest development:

**Backend:**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env to use localhost for DB_HOST
npm run dev
```

**Frontend:**
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

### Option 3: Production Docker (Current Setup)

For production-like testing, rebuild after changes:
```bash
docker-compose up -d --build
```

### Development Tips

1. **Backend Development**
   - Make changes in `backend/src/`
   - Server auto-reloads in development mode (with dev setup)
   - Run migrations when schema changes

2. **Frontend Development**
   - Make changes in `frontend/src/`
   - Hot module replacement enabled (with dev setup)
   - API calls proxy to backend

3. **Database Changes**
   - Create migration: `npm run migrate:make migration_name`
   - Update migration file
   - Run migration: `npm run migrate`

---

## How to Run Tests

This section provides step-by-step instructions for running all types of tests in the application.

### Prerequisites

Before running tests, ensure:
- ✅ Backend server is running on `http://localhost:3001` (for E2E tests)
- ✅ Frontend server is running on `http://localhost:5173` (dev) or `http://localhost` (prod) (for E2E tests)
- ✅ Database is set up and migrations are run (for E2E tests)

### Step 1: Backend Unit Tests

Run unit tests for the backend service layer, repositories, and controllers.

**Location:** `backend/src/`

**Run tests:**
```bash
cd backend
npm test
```

**Run tests in watch mode:**
```bash
cd backend
npm run test:watch
```

**Run tests with coverage:**
```bash
cd backend
npm run test:coverage
```

### Step 2: Frontend Unit Tests

Run unit tests for React components and hooks.

**Location:** `frontend/src/`

**Run tests:**
```bash
cd frontend
npm test
```

**Run tests in watch mode:**
```bash
cd frontend
npm run test:watch
```

**Run tests with coverage:**
```bash
cd frontend
npm run test:coverage
```

### Step 3: End-to-End (E2E) Tests with Playwright

E2E tests verify complete user workflows including CRUD operations, form validation, and error handling.

**Location:** `tests/e2e/`

#### Installation (First Time Only)

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Install Playwright browsers:**
   ```bash
   npx playwright install
   ```

#### Running E2E Tests

**Run all E2E tests:**
```bash
npm run test:e2e
```

**Run with Playwright UI (interactive mode - recommended for debugging):**
```bash
npm run test:e2e:ui
```

**Run in headed mode (see browser window):**
```bash
npm run test:e2e:headed
```

**Run in debug mode (step through tests):**
```bash
npm run test:e2e:debug
```

**View test report:**
```bash
npm run test:e2e:report
```

#### Test Structure

The E2E tests are organized as follows:

- `tests/e2e/crud/` - Complete CRUD workflow tests
- `tests/e2e/validation/` - Form validation tests
- `tests/e2e/error-handling/` - Error handling scenarios
- `tests/e2e/helpers/` - Page objects and test utilities
- `tests/e2e/fixtures/` - Test data fixtures

#### Test Coverage

The E2E tests cover:

- **CRUD Workflows**: Create, Read, Update, Delete operations
- **Form Validation**: Required fields, email format, field length limits
- **Error Handling**: API errors, network failures, duplicate emails, invalid operations

### Quick Test Commands Reference

| Test Type | Command | Location |
|-----------|---------|----------|
| Backend Unit Tests | `cd backend && npm test` | `backend/` |
| Frontend Unit Tests | `cd frontend && npm test` | `frontend/` |
| E2E Tests | `npm run test:e2e` | Root directory |
| E2E Tests (UI) | `npm run test:e2e:ui` | Root directory |
| E2E Tests (Headed) | `npm run test:e2e:headed` | Root directory |
| E2E Tests (Debug) | `npm run test:e2e:debug` | Root directory |

## AI-Assisted Development Workflow

This project was developed using AI-assisted coding tools (specifically Cursor IDE with Composer) to accelerate development while maintaining code quality and best practices. The AI workflow involved:

### Development Process

1. **Architecture Planning**
   - AI-assisted in designing the clean architecture with separation of concerns
   - Repository pattern implementation for data access layer
   - Service layer for business logic separation
   - Controller layer for HTTP request handling

2. **Code Generation**
   - Type-safe TypeScript interfaces and types generated with AI assistance
   - Database migrations created with proper naming conventions and indexes
   - React components structured with presentation/logic separation
   - Custom hooks for data fetching and mutations

3. **Code Review & Refinement**
   - AI-assisted code review for type safety and best practices
   - Import statement validation and correction
   - Error handling patterns consistency across the codebase
   - Performance optimization suggestions (React.memo, useMemo, useCallback)

4. **Testing Implementation**
   - Unit tests for service layer business logic
   - E2E test scenarios for CRUD workflows
   - Test data fixtures and page object patterns
   - Test coverage validation

5. **Documentation**
   - README.md generation with comprehensive setup instructions
   - API documentation with Swagger/OpenAPI
   - Code comments and inline documentation
   - Docker configuration and environment setup guides

### Benefits of AI-Assisted Development

- **Faster Development**: Rapid prototyping and implementation of features
- **Consistency**: Uniform code patterns and architecture across the codebase
- **Type Safety**: Comprehensive TypeScript type definitions
- **Best Practices**: Adherence to industry standards and clean code principles
- **Documentation**: Comprehensive documentation generated alongside code

### Quality Assurance

All AI-generated code was:
- Reviewed for correctness and adherence to requirements
- Tested with unit and E2E tests
- Validated for type safety and error handling
- Optimized for performance and maintainability

## Type Safety

Both frontend and backend use strict TypeScript configuration:
- Strict mode enabled
- No implicit any
- Unused variables/parameters checked
- Proper type definitions throughout

## Performance Optimizations

- **Frontend:**
  - React.memo for component memoization
  - useMemo and useCallback for expensive operations
  - Code splitting with Vite
  - Optimized Material-UI bundle

- **Backend:**
  - Connection pooling for database
  - Indexed database queries
  - Efficient error handling
  - Request logging middleware

## Environment Variables

### Backend Environment Variables

Create `backend/.env` file (copy from `backend/.env.example`):

```bash
cp backend/.env.example backend/.env
```

**backend/.env.example** contents:
```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Database Configuration
# For Docker: use 'postgres' (service name)
# For Local: use 'localhost'
DB_HOST=localhost
DB_PORT=5432
DB_NAME=customer_accounts_db
DB_USER=postgres
DB_PASSWORD=postgres

# Database Connection Pool
DB_POOL_MIN=2
DB_POOL_MAX=10
```

**Important Notes:**
- **For Docker**: Change `DB_HOST=postgres` (service name in docker-compose)
- **For Local Development**: Keep `DB_HOST=localhost`
- Set `NODE_ENV=production` for production builds

### Frontend Environment Variables

Create `frontend/.env` file (copy from `frontend/.env.example`):

```bash
cp frontend/.env.example frontend/.env
```

**frontend/.env.example** contents:
```env
# API Base URL Configuration
# This is the base URL for the backend API
# For Docker: use http://localhost:3001
# For Local Development: use http://localhost:3001
# For Production: set to your production API URL
VITE_API_BASE_URL=http://localhost:3001
```

**Important Notes:**
- Vite requires environment variables to be prefixed with `VITE_` to be exposed to client-side code
- This variable is used at **build time**, so rebuild the frontend if you change it
- For Docker, use `http://localhost:3001` (not the service name, as it's accessed from the browser)

### Docker Compose Environment Variables

Environment variables can be set in three ways:
1. **docker-compose.yml** - Directly in the file (current setup with defaults)
2. **Root .env file** - For docker-compose variable substitution (optional)
3. **Application .env files** - `backend/.env` and `frontend/.env` (copied into containers)

**Root .env.example** (optional, for docker-compose customization):
```env
# Docker Compose Environment Variables
# Copy to .env in project root to customize docker-compose values

# PostgreSQL Configuration
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=customer_accounts_db

# Backend Configuration
BACKEND_PORT=3001
NODE_ENV=production

# Frontend Configuration
FRONTEND_PORT=80
```

**Priority Order:**
1. docker-compose.yml environment variables (highest priority)
2. Application .env files (`backend/.env`, `frontend/.env`)
3. Default values in code (lowest priority)

The Dockerfiles will copy `.env` files if they exist using `COPY .env* ./`, but docker-compose.yml environment variables take precedence.

---

## Jenkins CI/CD Server

### 🚀 How to Start Jenkins Server

Jenkins is configured to run in Docker with Docker CLI support for building Docker images.

#### Prerequisites

- Docker and Docker Compose installed
- Docker Desktop running (on Windows/Mac)

#### Step 1: Build Jenkins Image

```bash
# Build the custom Jenkins image with Docker CLI support
docker-compose -f docker-compose.jenkins.yml build
```

**Note:** This only needs to be done once, or when the Jenkins Dockerfile changes.

#### Step 2: Start Jenkins Server

```bash
# Start Jenkins in detached mode
docker-compose -f docker-compose.jenkins.yml up -d
```

#### Step 3: Access Jenkins

- **Jenkins Web UI**: http://localhost:8080
- **Jenkins Agent Port**: 50000 (for agent communication)

#### Step 4: Get Initial Admin Password

```bash
# Get the initial admin password
docker exec jenkins_server cat /var/jenkins_home/secrets/initialAdminPassword
```

Copy the password and use it when you first access Jenkins at http://localhost:8080.

#### Step 5: Configure Jenkins

1. **Unlock Jenkins**: Enter the initial admin password from Step 4
2. **Install Plugins**: Choose "Install suggested plugins" or customize
3. **Create Admin User**: Set up your admin account
4. **Configure Docker Hub Credentials**:
   - Go to **Manage Jenkins** → **Credentials** → **System** → **Global credentials**
   - Add new credentials with ID: `dockerhub-credentials`
   - Add your Docker Hub username and password/token

#### Step 6: Create Pipeline Job

1. **Create New Item**: Click "New Item" on Jenkins dashboard
2. **Choose Pipeline**: Select "Pipeline" as the job type
3. **Configure Pipeline**:
   - **Definition**: Pipeline script from SCM
   - **SCM**: Git
   - **Repository URL**: Your repository URL
   - **Script Path**: `Jenkinsfile` (default)
4. **Save and Build**: Click "Save" then "Build Now"

### Jenkins Management Commands

```bash
# Check Jenkins status
docker-compose -f docker-compose.jenkins.yml ps

# View Jenkins logs
docker-compose -f docker-compose.jenkins.yml logs -f jenkins

# Stop Jenkins
docker-compose -f docker-compose.jenkins.yml down

# Stop and remove volumes (⚠️ removes all Jenkins data)
docker-compose -f docker-compose.jenkins.yml down -v

# Restart Jenkins
docker-compose -f docker-compose.jenkins.yml restart
```

### Verify Docker Integration

To verify that Jenkins can build Docker images:

```bash
# Check Docker version inside Jenkins container
docker exec jenkins_server docker --version

# Check if Jenkins can see Docker containers
docker exec jenkins_server docker ps
```

### Jenkins Features

- ✅ **Docker CLI Support** - Can build Docker images from pipelines
- ✅ **Docker Socket Access** - Access to host Docker daemon
- ✅ **Persistent Storage** - Jenkins data persisted in Docker volume
- ✅ **Health Checks** - Automatic health monitoring
- ✅ **CI/CD Pipeline** - Ready to use with `Jenkinsfile` in repository

### Troubleshooting

**Jenkins won't start:**
- Check Docker Desktop is running
- Verify port 8080 is not in use: `netstat -an | grep 8080`
- Check logs: `docker-compose -f docker-compose.jenkins.yml logs`

**Docker commands fail in Jenkins:**
- Verify Docker socket is accessible: `docker exec jenkins_server docker ps`
- Check Jenkins container has proper permissions
- Ensure Docker Desktop is running

**Can't access Jenkins web UI:**
- Verify container is running: `docker ps | grep jenkins`
- Check port mapping: `docker port jenkins_server`
- Try accessing http://localhost:8080/login directly

---

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check environment variables in `.env`
- Ensure database exists
- Check network connectivity (Docker)

### Frontend Can't Connect to Backend
- Verify backend is running on port 3001
- Check `VITE_API_BASE_URL` in frontend `.env`
- Check CORS configuration in backend

### Migration Errors
- Ensure database exists
- Check migration files for syntax errors
- Verify database user has proper permissions

## License

ISC

## Author

Built following clean architecture principles and best practices.

