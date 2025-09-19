# CI/CD Setup Guide - Automatic Deployment

This guide will help you set up automatic deployment from GitHub to your server using GitHub Actions.

## 🔧 Server Setup

### 1. Initial Server Setup

```bash
# On your server, clone the repository
sudo mkdir -p /opt
cd /opt
sudo git clone https://github.com/YOUR_USERNAME/ub_masse_salariale_interface.git
sudo chown -R $USER:$USER ub_masse_salariale_interface
cd ub_masse_salariale_interface

# Make deploy script executable
chmod +x scripts/deploy.sh

# Initial deployment
./scripts/deploy.sh
```

### 2. SSH Key Setup

Generate SSH key for GitHub Actions (if you don't have one):

```bash
# On your server
ssh-keygen -t rsa -b 4096 -C "github-actions@your-domain.com"
# Save as: /home/your-user/.ssh/github_actions_key

# Add public key to authorized_keys
cat ~/.ssh/github_actions_key.pub >> ~/.ssh/authorized_keys

# Display private key (copy this for GitHub secrets)
cat ~/.ssh/github_actions_key
```

## 🔐 GitHub Secrets Configuration

### 1. Go to GitHub Repository Settings

1. Navigate to your repository on GitHub
2. Go to **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**

### 2. Add Required Secrets

Add these secrets one by one:

#### `SERVER_HOST`
- **Name**: `SERVER_HOST`
- **Value**: Your server IP address or domain name
- **Example**: `192.168.1.100` or `your-server.com`

#### `SERVER_USER`
- **Name**: `SERVER_USER`
- **Value**: Your server username
- **Example**: `ubuntu`, `root`, or your custom username

#### `SERVER_SSH_KEY`
- **Name**: `SERVER_SSH_KEY`
- **Value**: The private SSH key content (from step 2 above)
- **Format**: Copy the entire content including `-----BEGIN OPENSSH PRIVATE KEY-----` and `-----END OPENSSH PRIVATE KEY-----`

#### `SERVER_PORT` (Optional)
- **Name**: `SERVER_PORT`
- **Value**: SSH port (default is 22)
- **Example**: `22` or `2222`

### 3. Verify Secrets

Your secrets should look like this:
- ✅ `SERVER_HOST` = `your-server-ip`
- ✅ `SERVER_USER` = `your-username`
- ✅ `SERVER_SSH_KEY` = `-----BEGIN OPENSSH PRIVATE KEY-----...`
- ✅ `SERVER_PORT` = `22` (optional)

## 🚀 How It Works

### Automatic Deployment Triggers

The GitHub Action will automatically deploy when:
- ✅ You push to the `main` branch
- ✅ A pull request is merged to `main`

### Deployment Process

1. **GitHub Action starts** when code is pushed
2. **Builds the application** (runs tests if any)
3. **Connects to your server** via SSH
4. **Pulls latest code** from GitHub
5. **Stops old containers** gracefully
6. **Builds and starts new containers** with Docker
7. **Verifies deployment** success
8. **Cleans up old Docker images**

### What Happens on Your Server

```bash
# Automatic steps performed by GitHub Actions:
cd /opt/ub_masse_salariale_interface
git pull origin main
docker-compose down
docker-compose up -d --build
docker image prune -f
docker-compose ps
```

## 📋 Testing the Setup

### 1. Test SSH Connection

Test if GitHub can connect to your server:

```bash
# From your local machine, test with the same key
ssh -i path/to/github_actions_key your-user@your-server-ip
```

### 2. Test Deployment

1. Make a small change to your code
2. Commit and push to `main` branch:
   ```bash
   git add .
   git commit -m "Test automatic deployment"
   git push origin main
   ```
3. Go to GitHub → Actions tab
4. Watch the deployment process
5. Check your server on port 9099

## 🔍 Monitoring Deployments

### GitHub Actions

- Go to your repository → **Actions** tab
- View deployment logs and status
- See build and deployment history

### Server Monitoring

```bash
# Check container status
docker-compose ps

# View application logs
docker-compose logs -f

# Check if app is responding
curl http://localhost:9099

# View deployment script logs
tail -f /var/log/deploy.log  # if you set up logging
```

## 🛠️ Troubleshooting

### Common Issues

1. **SSH Connection Failed**
   ```
   Solution: Check SERVER_HOST, SERVER_USER, and SERVER_SSH_KEY secrets
   ```

2. **Permission Denied**
   ```bash
   # On server, ensure proper permissions
   sudo chown -R $USER:$USER /opt/ub_masse_salariale_interface
   ```

3. **Docker Build Failed**
   ```bash
   # Check server resources
   df -h  # disk space
   free -h  # memory
   docker system prune -f  # clean up
   ```

4. **Port 9099 Not Accessible**
   ```bash
   # Check if container is running
   docker-compose ps
   
   # Check port binding
   netstat -tlnp | grep 9099
   
   # Check firewall
   sudo ufw status
   sudo ufw allow 9099
   ```

### Manual Deployment

If automatic deployment fails, you can deploy manually:

```bash
# On your server
cd /opt/ub_masse_salariale_interface
./scripts/deploy.sh
```

## 🔄 Updating Data Files

To update salary data files:

1. **Option 1: Direct server update**
   ```bash
   # Copy new file to server
   scp new_salary_report.json user@server:/opt/ub_masse_salariale_interface/public/data/salary_report.json
   
   # Restart container
   ssh user@server "cd /opt/ub_masse_salariale_interface && docker-compose restart"
   ```

2. **Option 2: Through Git (recommended)**
   ```bash
   # Add new data file to repository
   cp new_salary_report.json public/data/salary_report.json
   git add public/data/salary_report.json
   git commit -m "Update salary data"
   git push origin main
   # Automatic deployment will handle the rest
   ```

## 🎉 Success!

Once set up, your deployment workflow will be:

1. **Develop** → Make changes locally
2. **Commit** → `git commit -m "Your changes"`
3. **Push** → `git push origin main`
4. **Relax** → GitHub automatically deploys to your server! ☕

Your application will be automatically updated on your server at `http://your-server:9099` every time you push to the main branch!
