FROM python:3.11-slim

WORKDIR /app

# Install system deps for psycopg2 and cryptography
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc libpq-dev libffi-dev libssl-dev python3-dev && \
    rm -rf /var/lib/apt/lists/*

# Install Python deps
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy app code
COPY . .

# Expose port
EXPOSE 8000

# Ensure start.sh is executable
RUN chmod +x start.sh

# Run the startup script
CMD ["./start.sh"]
