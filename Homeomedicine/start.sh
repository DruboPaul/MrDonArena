#!/bin/bash

# ============================================
#  Homeomedicine Website - Start Script
# ============================================

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "============================================"
echo "  Starting Homeomedicine Website..."
echo "============================================"
echo ""

# --- Start the Backend Server ---
echo "[1/2] Starting Backend Server (Express)..."
cd "$PROJECT_DIR/server"
npm run dev &
SERVER_PID=$!
echo "       Backend PID: $SERVER_PID"

# Give the server a moment to start
sleep 2

# --- Start the Frontend Client ---
echo "[2/2] Starting Frontend Client (Next.js)..."
cd "$PROJECT_DIR/client"
npm run dev &
CLIENT_PID=$!
echo "       Frontend PID: $CLIENT_PID"

echo ""
echo "============================================"
echo "  Both services are starting up!"
echo "============================================"
echo ""
echo "  Backend Server : http://localhost:5000"
echo "  Frontend Client: http://localhost:3000"
echo ""
echo "  PIDs saved to: $PROJECT_DIR/.pids"
echo "  To stop, run:  ./stop.sh"
echo "============================================"

# Save PIDs so stop.sh can kill them later
echo "$SERVER_PID" > "$PROJECT_DIR/.pids"
echo "$CLIENT_PID" >> "$PROJECT_DIR/.pids"

# Wait for both processes
wait
