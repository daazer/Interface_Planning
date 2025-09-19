#!/bin/bash

# UB Masse Salariale Interface - Deployment Script
# This script handles the deployment process on the server

set -e  # Exit on any error

echo "🚀 Starting deployment of UB Masse Salariale Interface..."

# Configuration
PROJECT_DIR="/opt/ub_masse_salariale_interface"
BACKUP_DIR="/opt/backups/ub_masse_salariale"
CONTAINER_NAME="ub_masse_salariale_interface"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running as root or with sudo
if [[ $EUID -eq 0 ]]; then
    print_warning "Running as root. Consider using a non-root user with docker permissions."
fi

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    print_error "Docker is not running or not accessible. Please start Docker."
    exit 1
fi

# Check if Docker Compose is available
if ! command -v docker-compose &> /dev/null; then
    print_error "docker-compose is not installed or not in PATH."
    exit 1
fi

# Navigate to project directory
if [ ! -d "$PROJECT_DIR" ]; then
    print_error "Project directory $PROJECT_DIR does not exist."
    print_status "Please clone the repository first:"
    echo "git clone https://github.com/YOUR_USERNAME/ub_masse_salariale_interface.git $PROJECT_DIR"
    exit 1
fi

cd "$PROJECT_DIR"
print_status "Changed to project directory: $PROJECT_DIR"

# Create backup directory if it doesn't exist
mkdir -p "$BACKUP_DIR"

# Backup current data if container exists
if docker ps -a --format 'table {{.Names}}' | grep -q "$CONTAINER_NAME"; then
    print_status "Creating backup of current data..."
    BACKUP_FILE="$BACKUP_DIR/backup_$(date +%Y%m%d_%H%M%S).tar.gz"
    
    if [ -d "public/data" ]; then
        tar -czf "$BACKUP_FILE" public/data/
        print_status "Backup created: $BACKUP_FILE"
    fi
fi

# Pull latest changes from Git
print_status "Pulling latest changes from Git..."
git fetch origin
git reset --hard origin/main
print_status "Git pull completed"

# Stop existing containers
print_status "Stopping existing containers..."
docker-compose down --remove-orphans

# Remove old images to free space
print_status "Cleaning up old Docker images..."
docker image prune -f

# Build and start new containers
print_status "Building and starting new containers..."
docker-compose up -d --build

# Wait for container to be ready
print_status "Waiting for container to be ready..."
sleep 10

# Check if container is running
if docker-compose ps | grep -q "Up"; then
    print_status "✅ Container is running successfully!"
else
    print_error "❌ Container failed to start. Check logs:"
    docker-compose logs
    exit 1
fi

# Show container status
print_status "Container status:"
docker-compose ps

# Show application logs (last 20 lines)
print_status "Recent application logs:"
docker-compose logs --tail=20

# Test if application is responding
print_status "Testing application health..."
if curl -f -s http://localhost:9099 > /dev/null; then
    print_status "✅ Application is responding on port 9099"
else
    print_warning "⚠️  Application might not be fully ready yet. Check logs if issues persist."
fi

print_status "🎉 Deployment completed successfully!"
print_status "Application is available at: http://your-server:9099"

# Show disk usage
print_status "Current disk usage:"
df -h | grep -E "Filesystem|/dev/"

echo ""
print_status "Deployment script finished at $(date)"
