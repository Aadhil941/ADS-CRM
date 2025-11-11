# Multi-stage build for backend
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Build TypeScript
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies
RUN npm install --omit=dev

# Install ts-node and typescript separately for running TypeScript migrations
# These are needed in production to run migration files (installed as regular deps)
RUN npm install ts-node typescript

# Copy built files from builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/src/migrations ./src/migrations
COPY --from=builder /app/src/config ./src/config
COPY --from=builder /app/package.json ./package.json

# Copy .env file if it exists (optional - environment variables can also be set via docker-compose)
# Note: In production, prefer using docker-compose environment variables or secrets
COPY .env* ./

# Expose port
EXPOSE 3001

# Run migrations and start server
CMD sh -c "echo 'Running database migrations...' && npm run migrate && echo 'Migrations completed successfully' && echo 'Starting server...' && npm start"

