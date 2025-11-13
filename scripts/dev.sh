#!/bin/bash

# Script to run both Vite frontend and Laravel backend together

echo "🚀 Starting AiSG Enterprise Development Servers..."

# Get the script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Kill existing processes using pkill (works in Replit)
pkill -f "php artisan serve" 2>/dev/null || true
pkill -f "vite" 2>/dev/null || true
sleep 1

# Start Laravel backend on port 8000
echo "📦 Starting Laravel API on port 8000..."
(cd "$PROJECT_ROOT/laravel-backend" && php artisan serve --host=0.0.0.0 --port=8000) &
LARAVEL_PID=$!
echo "Laravel PID: $LARAVEL_PID"

# Wait for Laravel to start
sleep 2

# Start Vite frontend on port 5000  
echo "⚛️  Starting React Frontend on port 5000..."
(cd "$PROJECT_ROOT/client" && npx vite --host 0.0.0.0 --port 5000) &
VITE_PID=$!
echo "Vite PID: $VITE_PID"

echo ""
echo "✅ Both servers are running:"
echo "   Frontend: http://localhost:5000"
echo "   Backend:  http://localhost:8000"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for both processes
wait $LARAVEL_PID $VITE_PID
