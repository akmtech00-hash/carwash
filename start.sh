#!/bin/bash
# Kill any existing processes on our ports
kill $(lsof -t -i:3001) 2>/dev/null
kill $(lsof -t -i:3000) 2>/dev/null
sleep 1

echo "=== Starting CarWash Pro Platform ==="

# Start Redis if not running
if ! redis-cli ping >/dev/null 2>&1; then
  echo "Starting Redis..."
  redis-server --daemonize yes
fi

# Start MySQL if not running
if ! /Applications/XAMPP/xamppfiles/bin/mysqladmin -u root status >/dev/null 2>&1; then
  echo "Starting MySQL..."
  /Applications/XAMPP/xamppfiles/bin/mysqld_safe --datadir=/Applications/XAMPP/xamppfiles/var/mysql &
  sleep 5
fi

# Start API
echo "Starting API on port 3001..."
cd /Users/asus/Documents/car-wash/apps/api
node dist/src/main.js > /tmp/carwash-api.log 2>&1 &
API_PID=$!
echo "API PID: $API_PID"

# Wait for API to be ready
for i in $(seq 1 20); do
  if curl -s http://localhost:3001/api/v1/services >/dev/null 2>&1; then
    echo "API is ready!"
    break
  fi
  sleep 1
done

# Start Web
echo "Starting Web on port 3000..."
cd /Users/asus/Documents/car-wash/apps/web
npx next dev > /tmp/carwash-web.log 2>&1 &
WEB_PID=$!
echo "Web PID: $WEB_PID"

# Wait for Web to be ready
for i in $(seq 1 30); do
  if curl -s -o /dev/null http://localhost:3000 2>/dev/null; then
    echo "Web is ready!"
    break
  fi
  sleep 1
done

echo ""
echo "=== All services started ==="
echo "Frontend: http://localhost:3000"
echo "Backend:  http://localhost:3001"
echo "Swagger:  http://localhost:3001/api/docs"
echo ""
echo "Demo Credentials:"
echo "  Admin:    admin@carwash.com / Admin123!"
echo "  Customer: customer@demo.com / Customer123!"
echo "  Worker:   worker@demo.com / Worker123!"
echo ""
echo "API PID: $API_PID | Web PID: $WEB_PID"
echo "To stop: kill $API_PID $WEB_PID"
