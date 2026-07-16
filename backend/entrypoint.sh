#!/bin/bash
set -e

# Remove a potentially pre-existing server.pid for Rails.
rm -f /app/tmp/pids/server.pid

# Wait for database connection to be ready before running commands
echo "Waiting for database to be ready..."
until pg_isready -h "${DB_HOST:-db}" -U "${DATABASE_USERNAME:-postgres}" -p "${DB_PORT:-5432}" >/dev/null 2>&1; do
  echo "Database not ready yet, sleeping..."
  sleep 1
done
echo "Database is ready! Preparing database (db:prepare)..."
bundle exec rails db:prepare

# Execute the container's main process (CMD in Dockerfile)
exec "$@"
