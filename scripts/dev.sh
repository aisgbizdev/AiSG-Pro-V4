#!/bin/bash

# Script to run both Vite frontend and Laravel backend together

echo "🚀 Starting AiSG Enterprise Development Servers..."

# Kill any existing processes on ports 5000 and 8000
lsof -ti:5000 | xargs kill -9 2>/dev/null || true
lsof -ti:8000 | xargs kill -9 2>/dev/null || true

# Start Laravel backend on port 8000
echo "📦 Starting Laravel API on port 8000..."
cd laravel-backend && php artisan serve --host=0.0.0.0 --port=8000 &
LARAVEL_PID=$!

# Start Vite frontend on port 5000
echo "⚛️  Starting React Frontend on port 5000..."
cd ../client && npm run dev -- --host 0.0.0.0 --port 5000 &
VITE_PID=$!

# Wait for both processes
wait $LARAVEL_PID $VITE_PID
