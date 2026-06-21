#!/bin/bash
cd "$(dirname "$0")/apps/api"

# Load .env
if [ -f .env ]; then
  set -a
  source .env
  set +a
fi

export API_PORT="${API_PORT:-3001}"
export NODE_ENV=production

echo "=== Starting CarWash API on port $API_PORT ==="
exec node dist/src/main.js
