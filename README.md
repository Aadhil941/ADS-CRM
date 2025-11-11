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

- Docker and Docker Compose (recommended)
- OR Node.js 20+ and PostgreSQL 15+ (for manual setup)

## Quick Start with Docker

### Development Mode (Recommended for Active Development)

For development with **hot-reloading** (no rebuild needed after changes):

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ADSoftware
   ```

2. **Configure environment variables (Optional)**
   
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

3. **Start development environment**
   ```bash
   # First time: build images
   docker-compose -f docker-compose.dev.yml up --build
   
   # Subsequent starts: no rebuild needed
   docker-compose -f docker-compose.dev.yml up
   ```

4. **Access the application**
   - **Frontend**: http://localhost:5173 (Vite dev server with Hot Module Replacement)
   - **Backend API**: http://localhost:3001 (auto-reloads on file changes)
   - **Backend Health Check**: http://localhost:3001/health
   - **Database**: localhost:5432

5. **Development benefits**
   - ✅ **No rebuild needed** - changes reflect immediately
   - ✅ **Hot Module Replacement** - frontend updates instantly
   - ✅ **Auto-reload** - backend restarts on file changes
   - ✅ **Same Docker environment** as production

6. **Stop services**
   ```bash
   docker-compose -f docker-compose.dev.yml down
   ```

### Production Mode (For Testing Production Build)

For production-like testing (requires rebuild after changes):

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ADSoftware
   ```

2. **Configure environment variables (Optional)**
   
   For custom configuration, create `.env` files from the examples:
   
   **Backend** (`backend/.env`):
   ```bash
   cp backend/.env.example backend/.env
   ```
   Edit `backend/.env` if you need to override default values.
   - For **Docker**: Change `DB_HOST=postgres` (use service name)
   - For **Local Development**: Keep `DB_HOST=localhost`
   
   **Frontend** (`frontend/.env`):
   ```bash
   cp frontend/.env.example frontend/.env
   ```
   Edit `frontend/.env` to set the API URL (default: `http://localhost:3001`).
   
   **Quick setup (copy both at once):**
   ```bash
   cp backend/.env.example backend/.env && cp frontend/.env.example frontend/.env
   ```
   
   **Note**: If you don't create `.env` files, docker-compose.yml will use default values. The `.env.example` files are provided as templates.

3. **Start all services**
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

4. **Verify services are running**
   ```bash
   # Check service status
   docker-compose ps
   
   # Check backend logs
   docker-compose logs backend
   
   # Check frontend logs
   docker-compose logs frontend
   ```

5. **Access the application**
   - **Frontend**: http://localhost
   - **Backend API**: http://localhost:3001
   - **Backend Health Check**: http://localhost:3001/health
   - **Database**: localhost:5432

6. **Stop services**
   ```bash
   docker-compose down
   ```
   
   To remove volumes (database data):
   ```bash
   docker-compose down -v
   ```

The Docker setup automatically:
- Creates PostgreSQL database
- Runs database migrations on backend startup
- Builds and starts the backend server
- Builds and serves the frontend

## Manual Setup

### Backend Setup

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

5. **Run migrations**
   ```bash
   npm run migrate
   ```

6. **Start the server**
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm run build
   npm start
   ```

### Frontend Setup

1. **Navigate to frontend directory**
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

5. **Build for production**
   ```bash
   npm run build
   npm run preview
   ```

## Database Migrations

### Running Migrations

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

### Creating New Migrations

**With Docker:**
```bash
docker-compose exec backend npm run migrate:make migration_name
```

**Manual Setup:**
```bash
cd backend
npm run migrate:make migration_name
```

### Rolling Back Migrations

**With Docker:**
```bash
docker-compose exec backend npm run migrate:rollback
```

**Manual Setup:**
```bash
cd backend
npm run migrate:rollback
```

### Accessing Database Directly

You can access the PostgreSQL database directly using:

```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U postgres -d customer_accounts_db

# Run SQL queries
docker-compose exec postgres psql -U postgres -d customer_accounts_db -c "SELECT * FROM customer_accounts;"

# List all tables
docker-compose exec postgres psql -U postgres -d customer_accounts_db -c "\dt"
```

## API Documentation

### Base URL
- Development: `http://localhost:3001/api`
- Production: Configure via environment variables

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

## Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

### End-to-End (E2E) Tests with Playwright

E2E tests are located in the `tests/e2e/` directory and cover CRUD workflows, form validation, and error handling scenarios.

#### Prerequisites

Before running E2E tests, ensure:
1. Backend server is running on `http://localhost:3001`
2. Frontend server is running on `http://localhost:5173` (dev) or `http://localhost` (prod)
3. Database is set up and migrations are run

#### Installation

Install Playwright dependencies:
```bash
npm install
```

Install Playwright browsers (first time only):
```bash
npx playwright install
```

#### Running E2E Tests

**Run all E2E tests:**
```bash
npm run test:e2e
```

**Run with Playwright UI (interactive mode):**
```bash
npm run test:e2e:ui
```

**Run in headed mode (see browser):**
```bash
npm run test:e2e:headed
```

**Run in debug mode:**
```bash
npm run test:e2e:debug
```

**View test report:**
```bash
npm run test:e2e:report
```

#### Test Structure

- `tests/e2e/crud/` - CRUD workflow tests
- `tests/e2e/validation/` - Form validation tests
- `tests/e2e/error-handling/` - Error handling scenarios
- `tests/e2e/helpers/` - Page objects and test utilities
- `tests/e2e/fixtures/` - Test data fixtures

#### Test Coverage

The E2E tests cover:
- **CRUD Workflows**: Create, Read, Update, Delete operations
- **Form Validation**: Required fields, email format, field length limits
- **Error Handling**: API errors, network failures, duplicate emails, invalid operations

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

