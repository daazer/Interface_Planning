# Deployment Guide

## 🚀 Automatic Deployment (Recommended)

For automatic deployment with GitHub Actions, see **[CICD_SETUP.md](CICD_SETUP.md)**.

This will automatically deploy your application every time you push to the main branch.

## 📋 Manual Deployment with Docker

### Prerequisites
- Docker and Docker Compose installed on your server
- Git installed on your server

### Deployment Steps

1. **Clone the repository on your server:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/ub_masse_salariale_interface.git
   cd ub_masse_salariale_interface
   ```

2. **Build and run with Docker Compose:**
   ```bash
   docker-compose up -d --build
   ```

3. **Verify the application is running:**
   ```bash
   docker-compose ps
   ```

The application will be available on port **9099**.

### Configuration

#### Port Configuration
The application runs on port 9099 as specified in `docker-compose.yml`. To change the port:
```yaml
ports:
  - "YOUR_PORT:3000"
```

#### Data Files
- Place your JSON files in `public/data/`
- The main file should be named `salary_report.json`
- The data folder is mounted as a volume for easy updates

#### Environment Variables
You can add environment variables in `docker-compose.yml`:
```yaml
environment:
  - NODE_ENV=production
  - NEXT_TELEMETRY_DISABLED=1
  - YOUR_CUSTOM_VAR=value
```

### Updating the Application

1. **Pull latest changes:**
   ```bash
   git pull origin main
   ```

2. **Rebuild and restart:**
   ```bash
   docker-compose down
   docker-compose up -d --build
   ```

### Updating Data Files

1. **Copy new JSON file to the data folder:**
   ```bash
   cp your_new_salary_report.json public/data/salary_report.json
   ```

2. **Restart the container to reload data:**
   ```bash
   docker-compose restart
   ```

### Nginx Configuration Example

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:9099;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### SSL Configuration (Optional)

For HTTPS, add SSL configuration to your Nginx:
```nginx
server {
    listen 443 ssl;
    server_name your-domain.com;
    
    ssl_certificate /path/to/your/certificate.crt;
    ssl_certificate_key /path/to/your/private.key;
    
    location / {
        proxy_pass http://localhost:9099;
        # ... other proxy settings
    }
}
```

### Monitoring

Check application logs:
```bash
docker-compose logs -f ub-masse-salariale
```

Check container status:
```bash
docker-compose ps
```

### Troubleshooting

1. **Port already in use:**
   ```bash
   sudo lsof -i :9099
   # Kill the process or change the port in docker-compose.yml
   ```

2. **Container won't start:**
   ```bash
   docker-compose logs ub-masse-salariale
   ```

3. **Data not loading:**
   - Verify `public/data/salary_report.json` exists
   - Check file permissions
   - Restart the container
