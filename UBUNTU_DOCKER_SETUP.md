# Docker Setup Guide for Ubuntu (Hostinger)

This guide provides step-by-step instructions to install Docker and Docker Compose on Ubuntu and run the Pehchan project.

## Prerequisites

- Ubuntu server (18.04 or later recommended)
- SSH access to your server
- Sudo/root privileges
- Basic knowledge of Linux commands

## Step 1: Update System Packages

```bash
sudo apt update
sudo apt upgrade -y
```

## Step 2: Install Required Dependencies

```bash
sudo apt install -y \
    apt-transport-https \
    ca-certificates \
    curl \
    gnupg \
    lsb-release
```

## Step 3: Add Docker's Official GPG Key

```bash
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
```

## Step 4: Set Up Docker Repository

```bash
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
```

## Step 5: Install Docker Engine

```bash
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

## Step 6: Verify Docker Installation

```bash
sudo docker --version
sudo docker run hello-world
```

If you see "Hello from Docker!" message, Docker is installed correctly.

## Step 7: Add Your User to Docker Group (Optional but Recommended)

This allows you to run Docker commands without `sudo`:

```bash
sudo usermod -aG docker $USER
```

**Important:** You need to log out and log back in (or restart your SSH session) for this to take effect.

To verify:

```bash
newgrp docker
docker ps
```

## Step 8: Install Docker Compose (if not already installed)

Docker Compose is usually included with Docker Desktop, but if you need to install it separately:

```bash
sudo apt install -y docker-compose-plugin
```

Or install standalone version:

```bash
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
docker-compose --version
```

## Step 9: Configure Docker to Start on Boot

```bash
sudo systemctl enable docker
sudo systemctl start docker
sudo systemctl status docker
```

## Step 10: Upload Your Project to Server

### Option A: Using Git (Recommended)

```bash
# Install git if not already installed
sudo apt install -y git

# Clone your repository
git clone <your-repository-url> Pehchan
cd Pehchan
```

### Option B: Using SCP/SFTP

From your local machine:

```bash
scp -r /path/to/Pehchan user@your-server-ip:/home/user/
```

Or use an SFTP client like FileZilla, WinSCP, or Cyberduck.

## Step 11: Navigate to Project Directory

```bash
cd ~/Pehchan
# or wherever you uploaded the project
ls -la
```

Verify you see:

- `docker-compose.yml`
- `pehchan/` directory
- `nginx/` directory
- `Project-Maa-Frontend/` directory
- `penchan_backup.sql`

## Step 12: Configure Firewall (if enabled)

If you have UFW (Uncomplicated Firewall) enabled:

```bash
# Check firewall status
sudo ufw status

# Allow HTTP and HTTPS
sudo ufw allow 3072/tcp  # Nginx HTTP port
sudo ufw allow 443/tcp   # HTTPS
sudo ufw allow 3306/tcp  # MySQL (optional, only if accessing from outside)

# If you need to access backend directly
sudo ufw allow 5001/tcp  # Backend API (optional)
```

## Step 13: Start Docker Services

```bash
# Make sure you're in the project root directory
cd ~/Pehchan

# Start all services in detached mode
docker-compose up -d
```

This will:

- Pull required Docker images (MySQL, Nginx, .NET SDK)
- Build the backend application
- Start MySQL, Backend, and Nginx containers
- Initialize the database with `penchan_backup.sql`

## Step 14: Check Service Status

```bash
# Check if all containers are running
docker-compose ps

# View logs
docker-compose logs -f

# View logs for specific service
docker-compose logs -f backend
docker-compose logs -f mysql
docker-compose logs -f nginx
```

## Step 15: Verify Application is Running

```bash
# Test the API endpoint
curl http://localhost:3072/api/UserLogin/login \
  -H "Content-Type: application/json" \
  -d '{"UserName":"admin","Password":"admin123"}'

# Or test from your browser
# http://your-server-ip:3072/
```

## Step 16: Access Your Application

- **Frontend**: `http://your-server-ip:3072/` or `http://your-domain.com:3072/`
- **Backend API**: `http://your-server-ip:3072/api/`
- **Direct Backend**: `http://your-server-ip:5001/` (if firewall allows)

## Common Commands

### Stop Services

```bash
docker-compose down
```

### Stop and Remove Volumes (⚠️ Deletes database data)

```bash
docker-compose down -v
```

### Restart Services

```bash
docker-compose restart
```

### Rebuild After Code Changes

```bash
docker-compose up -d --build
```

### View Container Logs

```bash
docker-compose logs -f backend
docker-compose logs -f mysql
docker-compose logs -f nginx
```

### Access MySQL Container

```bash
docker exec -it pehchan_mysql mysql -u pehchan_user -ppehchan_password penchan
```

### Access Backend Container

```bash
docker exec -it pehchan_backend /bin/bash
```

### Check Disk Space

```bash
docker system df
```

### Clean Up Unused Resources

```bash
docker system prune -a
```

## Troubleshooting

### Issue: Permission Denied

**Solution:**

```bash
sudo usermod -aG docker $USER
newgrp docker
# Or use sudo with docker commands
```

### Issue: Port Already in Use

**Solution:**

```bash
# Find what's using the port
sudo netstat -tulpn | grep :3072
# or
sudo lsof -i :3072

# Stop the conflicting service or change port in docker-compose.yml
```

### Issue: Cannot Connect to MySQL

**Solution:**

```bash
# Check MySQL container status
docker-compose ps mysql
docker-compose logs mysql

# Verify network connectivity
docker network inspect pehchan_pehchan_network
```

### Issue: Out of Disk Space

**Solution:**

```bash
# Check disk usage
df -h

# Clean up Docker
docker system prune -a --volumes
```

### Issue: Container Keeps Restarting

**Solution:**

```bash
# Check logs for errors
docker-compose logs backend
docker-compose logs mysql

# Check container status
docker-compose ps
```

## Hostinger-Specific Notes

### If Using Hostinger VPS:

1. **SSH Access**: Use the SSH credentials provided in your Hostinger control panel
2. **Firewall**: Hostinger may have a firewall in their control panel - ensure ports 3072, 443 are open
3. **Domain Configuration**: Point your domain's A record to your VPS IP address
4. **SSL Certificate**: Consider setting up Let's Encrypt SSL certificate using Certbot

### Setting Up SSL (Optional but Recommended)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Stop Nginx container temporarily
docker-compose stop nginx

# Get SSL certificate
sudo certbot certonly --standalone -d your-domain.com

# Update nginx.conf to use SSL certificates
# Then restart nginx
docker-compose start nginx
```

## Security Recommendations

1. **Change Default Passwords**: Update passwords in `docker-compose.yml`
2. **Use Environment Files**: Move sensitive data to `.env` file
3. **Enable Firewall**: Configure UFW or iptables
4. **Regular Updates**: Keep system and Docker updated
5. **Backup Database**: Regularly backup MySQL data
6. **SSL/TLS**: Use HTTPS for production

## Backup Database

```bash
# Create backup
docker exec pehchan_mysql mysqldump -u pehchan_user -ppehchan_password penchan > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore backup
docker exec -i pehchan_mysql mysql -u pehchan_user -ppehchan_password penchan < backup_file.sql
```

## Monitoring

### Check Resource Usage

```bash
docker stats
```

### View Container Resource Limits

```bash
docker inspect pehchan_backend | grep -A 10 "Memory"
```

## Next Steps

1. Configure your domain DNS to point to server IP
2. Set up SSL certificate for HTTPS
3. Configure automatic backups
4. Set up monitoring and logging
5. Configure firewall rules
6. Review and update security settings

## Support

If you encounter issues:

1. Check container logs: `docker-compose logs`
2. Verify network connectivity: `docker network ls`
3. Check system resources: `df -h` and `free -m`
4. Review Docker documentation: https://docs.docker.com/

---

**Last Updated**: December 2024
**Tested on**: Ubuntu 20.04 LTS, Ubuntu 22.04 LTS
