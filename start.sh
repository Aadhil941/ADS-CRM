#!/bin/bash

# Startup script for Customer Account Management Application
# This script checks Docker status and starts the application

echo "=========================================="
echo "Customer Account Management Application"
echo "=========================================="
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "ERROR: Docker is not running!"
    echo "Please start Docker Desktop and try again."
    exit 1
fi

echo "✓ Docker is running"
echo ""

# Check if containers are already running
if docker ps | grep -q "customer_accounts"; then
    echo "Containers are already running. Stopping them first..."
    docker-compose down
    echo ""
fi

echo "Building and starting services..."
echo "This may take a few minutes on first run..."
echo ""

# Build and start services
docker-compose up -d --build

# Wait for services to be ready
echo ""
echo "Waiting for services to start..."
sleep 10

# Check service status
echo ""
echo "=========================================="
echo "Service Status:"
echo "=========================================="
docker-compose ps

echo ""
echo "=========================================="
echo "Application URLs:"
echo "=========================================="
echo "Frontend:  http://localhost"
echo "Backend:   http://localhost:3001"
echo "Health:    http://localhost:3001/health"
echo "API Docs:  http://localhost:3001/api-docs"
echo ""

# Check backend health
echo "Checking backend health..."
sleep 5
if curl -f http://localhost:3001/health > /dev/null 2>&1; then
    echo "✓ Backend is healthy"
else
    echo "⚠ Backend health check failed (may still be starting)"
    echo "Check logs with: docker-compose logs backend"
fi

echo ""
echo "To view logs:"
echo "  docker-compose logs -f"
echo ""
echo "To stop services:"
echo "  docker-compose down"
echo ""

