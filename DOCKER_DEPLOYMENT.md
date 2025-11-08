# 🐳 Docker Deployment Guide

## Overview

Aplikasi Dagangkan sudah dikonfigurasi untuk berjalan di Docker dengan Docker Compose. Setup ini mencakup:

- **PHP 8.2 + Laravel 11** dengan Nginx
- **MySQL 8.0** dengan persistent storage
- **PHPMyAdmin** untuk manajemen database
- **Supervisor** untuk process management

---

## 📋 Prerequisites

- Docker Desktop terinstall
- Docker Compose terinstall
- Minimal 2GB RAM available
- Port 8080, 8081, dan 3307 tidak digunakan

---

## 🚀 Quick Start

### 1. Deploy dengan Script (Recommended)

```bash
./docker-deploy.sh
```

Script ini akan otomatis:
- Build Docker images
- Start containers
- Run migrations
- Optimize application

### 2. Deploy Manual

```bash
# Copy environment file
cp .env.docker .env

# Build dan start containers
docker-compose up -d --build

# Wait for MySQL
sleep 10

# Run migrations
docker-compose exec app php artisan migrate --force

# Optimize
docker-compose exec app php artisan config:cache
```

---

## 🌐 Access URLs

| Service | URL | Description |
|---------|-----|-------------|
| **Main App** | http://localhost:8080 | Aplikasi Dagangkan |
| **PHPMyAdmin** | http://localhost:8081 | Database Management |
| **MySQL** | localhost:3307 | Database (external) |

---

## 🗄️ Database Configuration

**Container Internal:**
- Host: `mysql`
- Port: `3306`
- Database: `dagangkan`
- Username: `dagangkan_user`
- Password: `dagangkan_pass`

**External Access (from host):**
- Host: `localhost`
- Port: `3307`
- Username: `root`
- Password: `root_password`

---

## 📦 Container Services

### App Container
- **Name:** `dagangkan_app`
- **Port:** 8080 (host) → 80 (container)
- **Services:** PHP-FPM, Nginx, Laravel
- **Volumes:** 
  - `./storage` → `/var/www/html/storage` (persistent)
  - `./bootstrap/cache` → `/var/www/html/bootstrap/cache`

### MySQL Container
- **Name:** `dagangkan_mysql`
- **Port:** 3307 (host) → 3306 (container)
- **Volume:** `mysql_data` (Docker volume - persistent)
- **Health Check:** Active

### PHPMyAdmin Container
- **Name:** `dagangkan_phpmyadmin`
- **Port:** 8081 (host) → 80 (container)

---

## 🔧 Common Commands

### Container Management

```bash
# Start containers
docker-compose up -d

# Stop containers
docker-compose down

# Restart containers
docker-compose restart

# View logs
docker-compose logs -f

# View logs for specific service
docker-compose logs -f app
docker-compose logs -f mysql
```

### Application Commands

```bash
# Enter app container
docker-compose exec app bash

# Run artisan commands
docker-compose exec app php artisan [command]

# Clear cache
docker-compose exec app php artisan cache:clear

# Run migrations
docker-compose exec app php artisan migrate

# Create new migration
docker-compose exec app php artisan make:migration [name]

# Seed database
docker-compose exec app php artisan db:seed
```

### Database Commands

```bash
# Access MySQL CLI
docker-compose exec mysql mysql -u root -proot_password dagangkan

# Backup database
docker-compose exec mysql mysqldump -u root -proot_password dagangkan > backup.sql

# Restore database
docker-compose exec -T mysql mysql -u root -proot_password dagangkan < backup.sql

# Check database size
docker-compose exec mysql mysql -u root -proot_password -e "SELECT table_schema AS 'Database', ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) AS 'Size (MB)' FROM information_schema.TABLES WHERE table_schema = 'dagangkan';"
```

---

## 💾 Data Persistence

### MySQL Data
Data MySQL disimpan di Docker volume `mysql_data`:
```bash
# List volumes
docker volume ls

# Inspect volume
docker volume inspect dagangkan_mysql_data

# Backup volume
docker run --rm -v dagangkan_mysql_data:/data -v $(pwd):/backup alpine tar czf /backup/mysql_backup.tar.gz -C /data .

# Restore volume
docker run --rm -v dagangkan_mysql_data:/data -v $(pwd):/backup alpine tar xzf /backup/mysql_backup.tar.gz -C /data
```

### Application Storage
Storage Laravel (uploads, logs, etc) di-mount langsung dari host:
- `./storage` → Persistent
- `./bootstrap/cache` → Persistent

**Data TIDAK akan hilang** meskipun container dihapus!

---

## 🔍 Monitoring

### Check Container Status
```bash
docker-compose ps
```

### View Resource Usage
```bash
docker stats
```

### Health Checks
```bash
# Check app health
curl http://localhost:8080

# Check MySQL health
docker-compose exec mysql mysqladmin ping -h localhost -u root -proot_password
```

---

## 🛠️ Troubleshooting

### Port Already in Use

Jika port sudah digunakan, edit `docker-compose.yml`:

```yaml
services:
  app:
    ports:
      - "8082:80"  # Ganti 8080 → 8082
  
  phpmyadmin:
    ports:
      - "8083:80"  # Ganti 8081 → 8083
  
  mysql:
    ports:
      - "3308:3306"  # Ganti 3307 → 3308
```

### Permission Issues

```bash
# Fix storage permissions
docker-compose exec app chown -R www-data:www-data /var/www/html/storage
docker-compose exec app chmod -R 755 /var/www/html/storage
```

### MySQL Connection Failed

```bash
# Check MySQL status
docker-compose exec mysql mysqladmin ping -u root -proot_password

# Restart MySQL
docker-compose restart mysql

# Check logs
docker-compose logs mysql
```

### App Not Loading

```bash
# Clear all caches
docker-compose exec app php artisan optimize:clear

# Rebuild assets
docker-compose exec app npm run build

# Check nginx logs
docker-compose exec app tail -f /var/log/nginx/error.log
```

### Container Won't Start

```bash
# Remove all containers and volumes
docker-compose down -v

# Rebuild from scratch
docker-compose up -d --build --force-recreate
```

---

## 🔄 Updates & Maintenance

### Update Application Code

```bash
# Pull latest code
git pull

# Rebuild containers
docker-compose down
docker-compose up -d --build

# Run migrations
docker-compose exec app php artisan migrate --force

# Clear caches
docker-compose exec app php artisan optimize:clear
```

### Update Dependencies

```bash
# Update composer
docker-compose exec app composer update

# Update npm
docker-compose exec app npm update
docker-compose exec app npm run build
```

---

## 🔐 Security Considerations

### Production Deployment

1. **Change default passwords** di `docker-compose.yml`
2. **Set `APP_DEBUG=false`** di `.env`
3. **Generate new `APP_KEY`:**
   ```bash
   docker-compose exec app php artisan key:generate
   ```
4. **Enable HTTPS** dengan reverse proxy (Nginx/Traefik)
5. **Restrict PHPMyAdmin access** atau disable di production
6. **Set proper firewall rules** untuk MySQL port

---

## 📊 Performance Tuning

### Optimize Laravel

```bash
# Cache everything
docker-compose exec app php artisan config:cache
docker-compose exec app php artisan route:cache
docker-compose exec app php artisan view:cache

# Optimize composer
docker-compose exec app composer dump-autoload --optimize
```

### MySQL Tuning

Edit `docker/mysql/my.cnf` dan restart MySQL:
```bash
docker-compose restart mysql
```

---

## 🧹 Cleanup

### Remove Containers Only (Keep Data)
```bash
docker-compose down
```

### Remove Everything (Including Data)
```bash
docker-compose down -v
```

### Clean Up Docker System
```bash
# Remove unused images
docker image prune -a

# Remove unused volumes
docker volume prune

# Remove everything unused
docker system prune -a --volumes
```

---

## 📝 Environment Variables

Key environment variables di `.env.docker`:

```env
APP_URL=http://localhost:8080
DB_HOST=mysql                    # Container name
DB_PORT=3306                     # Internal port
DB_DATABASE=dagangkan
DB_USERNAME=dagangkan_user
DB_PASSWORD=dagangkan_pass
```

---

## 🎯 Architecture

```
┌─────────────────────────────────────────────┐
│           Docker Host (macOS)               │
│                                             │
│  ┌──────────────────────────────────────┐  │
│  │  dagangkan_app (Port 8080)           │  │
│  │  ┌────────────┐  ┌────────────┐     │  │
│  │  │   Nginx    │  │   PHP-FPM  │     │  │
│  │  │   (Port    │→ │   Laravel  │     │  │
│  │  │    80)     │  │            │     │  │
│  │  └────────────┘  └────────────┘     │  │
│  │         ↓                            │  │
│  │  Supervisor (Process Manager)       │  │
│  └──────────────────────────────────────┘  │
│                    ↓                        │
│  ┌──────────────────────────────────────┐  │
│  │  dagangkan_mysql (Port 3307)        │  │
│  │  ┌────────────────────────────────┐ │  │
│  │  │  MySQL 8.0                     │ │  │
│  │  │  Volume: mysql_data            │ │  │
│  │  └────────────────────────────────┘ │  │
│  └──────────────────────────────────────┘  │
│                                             │
│  ┌──────────────────────────────────────┐  │
│  │  dagangkan_phpmyadmin (Port 8081)   │  │
│  └──────────────────────────────────────┘  │
│                                             │
│  Network: dagangkan_network                 │
└─────────────────────────────────────────────┘
```

---

## ✅ Checklist Deployment

- [ ] Docker Desktop running
- [ ] Ports 8080, 8081, 3307 available
- [ ] `.env.docker` copied to `.env`
- [ ] Run `./docker-deploy.sh`
- [ ] Access http://localhost:8080
- [ ] Verify data in PHPMyAdmin
- [ ] Test application functionality
- [ ] Check logs: `docker-compose logs -f`

---

**🎉 Aplikasi Dagangkan siap berjalan di Docker!**

Untuk bantuan lebih lanjut, lihat logs atau hubungi tim development.
