#!/bin/bash
set -e

# Remove a potentially pre-existing server.pid for Rails.
rm -f /app/tmp/pids/server.pid

# Run database creation and migrations if not already done
echo "Preparing database (db:prepare)..."
bundle exec rails db:prepare

# Execute the container's main process (CMD in Dockerfile)
exec "$@"
