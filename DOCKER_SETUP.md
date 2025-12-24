# Docker Setup Guide for Pehchan Project

This guide explains how to run the Pehchan project using Docker, Nginx, and MySQL.

## Prerequisites

- Docker Desktop installed and running
- Docker Compose (usually included with Docker Desktop)

## Project Structure

The Docker setup includes:

- **MySQL 8.0**: Database server
- **.NET 8.0 Backend API**: ASP.NET Core Web API
- **Nginx**: Reverse proxy and static file server for frontend

## Quick Start

1. **Navigate to the project root directory:**

   ```bash
   cd /Users/ashirvadsatapathy/Desktop/Project\ 2/Pehchan
   ```

2. **Start all services:**

   ```bash
   docker-compose up -d
   ```

3. **View logs (optional):**

   ```bash
   docker-compose logs -f
   ```

4. **Access the application:**
   - Frontend: http://localhost:3072
   - Backend API: http://localhost:3072/api
   - Swagger UI: http://localhost:3072/swagger (if enabled)
   - Direct backend: http://localhost:5001

## Services Configuration

### MySQL Database

- **Port**: 3306
- **Database**: penchan
- **Root Password**: rootpassword
- **User**: pehchan_user
- **Password**: pehchan_password
- **Data Volume**: `mysql_data` (persists data)

The database will automatically initialize with the SQL backup file (`penchan_backup.sql`) if it exists.

### Backend API

- **Port**: 5001 (internal: 80)
- **Environment**: Production
- **Connection String**: Configured to connect to MySQL service

### Nginx

- **Port**: 3072 (HTTP, maps to internal port 80)
- **Port**: 443 (HTTPS - if configured)
- **Frontend**: Serves static files from `Project-Maa-Frontend/`
- **API Proxy**: Routes `/api/*` requests to backend

## Environment Variables

You can customize the setup by modifying environment variables in `docker-compose.yml`:

- `MYSQL_ROOT_PASSWORD`: MySQL root password
- `MYSQL_DATABASE`: Database name
- `MYSQL_USER`: Database user
- `MYSQL_PASSWORD`: Database user password
- `ConnectionStrings__DefaultConnection`: Backend database connection string

## Useful Commands

### Stop all services:

```bash
docker-compose down
```

### Stop and remove volumes (⚠️ deletes database data):

```bash
docker-compose down -v
```

### Rebuild containers after code changes:

```bash
docker-compose up -d --build
```

### View logs for a specific service:

```bash
docker-compose logs -f backend
docker-compose logs -f mysql
docker-compose logs -f nginx
```

### Access MySQL container:

```bash
docker exec -it pehchan_mysql mysql -u pehchan_user -p
# Password: pehchan_password
```

### Access backend container:

```bash
docker exec -it pehchan_backend /bin/bash
```

### Check service status:

```bash
docker-compose ps
```

## Troubleshooting

### Database connection issues:

1. Ensure MySQL container is healthy: `docker-compose ps`
2. Check MySQL logs: `docker-compose logs mysql`
3. Verify connection string in `docker-compose.yml`

### Backend not starting:

1. Check backend logs: `docker-compose logs backend`
2. Ensure MySQL is ready before backend starts (healthcheck configured)
3. Rebuild the backend: `docker-compose up -d --build backend`

### Frontend not loading:

1. Check Nginx logs: `docker-compose logs nginx`
2. Verify `Project-Maa-Frontend/` directory exists
3. Check Nginx configuration: `nginx/nginx.conf`

### Port conflicts:

If ports 3072, 443, 3306, or 5001 are already in use:

1. Stop the conflicting service, or
2. Modify port mappings in `docker-compose.yml`

## Development vs Production

- **Development**: Use `appsettings.Development.json` (not used in Docker)
- **Production**: Uses `appsettings.Production.json` with Docker MySQL connection

## Database Initialization

The MySQL container will automatically run any `.sql` files found in the `docker-entrypoint-initdb.d/` directory. The `penchan_backup.sql` file is mounted there, so it will be executed on first startup.

**Note**: SQL files are only executed if the database data directory is empty (first run).

## Security Notes

⚠️ **Important**: The default passwords in `docker-compose.yml` are for development only. For production:

1. Change all passwords
2. Use Docker secrets or environment files
3. Enable HTTPS in Nginx
4. Configure proper firewall rules

## File Structure

```
Pehchan/
├── docker-compose.yml          # Docker Compose configuration
├── pehchan/
│   ├── Dockerfile              # Backend container definition
│   ├── appsettings.Production.json
│   └── ...
├── nginx/
│   └── nginx.conf              # Nginx configuration
└── Project-Maa-Frontend/       # Frontend static files
```

## Next Steps

1. Customize passwords in `docker-compose.yml`
2. Configure SSL certificates for HTTPS (if needed)
3. Set up proper backup strategy for MySQL data
4. Configure production environment variables
