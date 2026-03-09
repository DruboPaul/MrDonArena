#!/bin/bash
set -e

echo "Starting Career Platform Backend..."

# Wait for DB to be ready (optional but good practice)
# echo "Waiting for database..."
# sleep 5

# Run any startup initialization logic
# Note: migrate.py or init_db() is called in main.py on startup
# python init_db.py

echo "Launching Gunicorn on port ${PORT:-8000}..."
exec gunicorn app.main:app -w 1 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:${PORT:-8000}
