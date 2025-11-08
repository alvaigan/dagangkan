#!/bin/bash

echo "🐳 Starting Dagangkan Docker Deployment..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

# Copy .env.docker to .env if .env doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.docker..."
    cp .env.docker .env
else
    echo "✅ .env file already exists"
fi

# Stop existing containers
echo "🛑 Stopping existing containers..."
docker-compose down

# Build and start containers
echo "🏗️  Building Docker images..."
docker-compose build --no-cache

echo "🚀 Starting containers..."
docker-compose up -d

# Wait for MySQL to be ready
echo "⏳ Waiting for MySQL to be ready..."
sleep 10

# Run migrations
echo "📦 Running database migrations..."
docker-compose exec -T app php artisan migrate --force

# Clear and cache config
echo "🔧 Optimizing application..."
docker-compose exec -T app php artisan config:cache
docker-compose exec -T app php artisan route:cache
docker-compose exec -T app php artisan view:cache

echo ""
echo "✅ Deployment completed successfully!"
echo ""
echo "📊 Application URLs:"
echo "   - Main App:    http://localhost:8080"
echo "   - PHPMyAdmin:  http://localhost:8081"
echo ""
echo "🗄️  Database Info:"
echo "   - Host:        localhost:3307"
echo "   - Database:    dagangkan"
echo "   - Username:    dagangkan_user"
echo "   - Password:    dagangkan_pass"
echo ""
echo "🔍 Useful commands:"
echo "   - View logs:           docker-compose logs -f"
echo "   - Stop containers:     docker-compose down"
echo "   - Restart containers:  docker-compose restart"
echo "   - Enter app shell:     docker-compose exec app bash"
echo ""
