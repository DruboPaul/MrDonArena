#!/bin/bash

# ============================================
#  Homeomedicine Website - Stop Script
# ============================================

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
PID_FILE="$PROJECT_DIR/.pids"

echo "============================================"
echo "  Stopping Homeomedicine Website..."
echo "============================================"
echo ""

# --- Method 1: Kill using saved PIDs ---
if [ -f "$PID_FILE" ]; then
    while read -r pid; do
        if kill -0 "$pid" 2>/dev/null; then
            kill "$pid" 2>/dev/null
            echo "  Killed process: $pid"
        fi
    done < "$PID_FILE"
    rm -f "$PID_FILE"
    echo ""
fi

# --- Method 2: Kill any remaining node processes on known ports ---
# Kill process on port 5000 (backend)
BACKEND_PID=$(lsof -ti:5000 2>/dev/null)
if [ -n "$BACKEND_PID" ]; then
    kill $BACKEND_PID 2>/dev/null
    echo "  Killed backend on port 5000 (PID: $BACKEND_PID)"
fi

# Kill process on port 3000 (frontend)
FRONTEND_PID=$(lsof -ti:3000 2>/dev/null)
if [ -n "$FRONTEND_PID" ]; then
    kill $FRONTEND_PID 2>/dev/null
    echo "  Killed frontend on port 3000 (PID: $FRONTEND_PID)"
fi

echo ""
echo "============================================"
echo "  All services stopped!"
echo "============================================"
