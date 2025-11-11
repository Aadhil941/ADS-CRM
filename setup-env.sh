#!/bin/bash
# Helper script to create .env files from .env.example

echo "Setting up environment files..."

# Backend .env
if [ ! -f backend/.env ]; then
  cp backend/.env.example backend/.env
  echo "✓ Created backend/.env"
else
  echo "⚠ backend/.env already exists, skipping..."
fi

# Frontend .env
if [ ! -f frontend/.env ]; then
  cp frontend/.env.example frontend/.env
  echo "✓ Created frontend/.env"
else
  echo "⚠ frontend/.env already exists, skipping..."
fi

echo ""
echo "Environment files setup complete!"
echo "Edit backend/.env and frontend/.env to customize configuration."
