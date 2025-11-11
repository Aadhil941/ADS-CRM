# Jenkins CI/CD Pipeline Setup Guide

This guide explains how to set up and configure the Jenkins CI/CD pipeline for the Customer Account Management Application.

## Prerequisites

### 1. Jenkins Server Requirements

- **Jenkins**: Version 2.400 or higher
- **Docker**: Installed and running on the Jenkins agent/node
- **Docker Compose**: Installed on the Jenkins agent/node
- **Git**: Installed on the Jenkins agent/node
- **curl**: Installed (for health checks)

### 2. Jenkins User Permissions

The Jenkins user must have Docker permissions:

```bash
# Add Jenkins user to docker group (Linux)
sudo usermod -aG docker jenkins

# Restart Jenkins service
sudo systemctl restart jenkins
```

### 3. Required Jenkins Plugins

Install the following plugins via Jenkins Plugin Manager:

- **Docker Pipeline** (`docker-workflow`)
- **Docker** (`docker-plugin`)
- **Git** (`git`)
- **Credentials Binding** (`credentials-binding`)
- **Timestamper** (`timestamper`) - Optional but recommended

To install plugins:
1. Go to **Manage Jenkins** → **Manage Plugins**
2. Navigate to **Available** tab
3. Search for each plugin and install
4. Restart Jenkins after installation

## Jenkins Configuration

### 1. Create Docker Hub Credentials

1. Go to **Manage Jenkins** → **Manage Credentials**
2. Click **Add Credentials**
3. Select **Username with password**
4. Configure:
   - **Kind**: Username with password
   - **Scope**: Global
   - **Username**: Your Docker Hub username
   - **Password**: Your Docker Hub password or access token
   - **ID**: `dockerhub-credentials` (must match exactly)
   - **Description**: Docker Hub credentials for CI/CD pipeline
5. Click **OK**

**Note**: For better security, use a Docker Hub access token instead of password:
- Go to Docker Hub → Account Settings → Security → New Access Token
- Create a token with read/write permissions
- Use the token as the password

### 2. Configure Jenkins Job

1. **Create a New Pipeline Job**:
   - Go to **New Item**
   - Enter job name (e.g., `customer-accounts-cicd`)
   - Select **Pipeline**
   - Click **OK**

2. **Configure Pipeline**:
   - **Definition**: Pipeline script from SCM
   - **SCM**: Git
   - **Repository URL**: Your Git repository URL
   - **Credentials**: Add Git credentials if repository is private
   - **Branches to build**: `*/main` or `*/master` (depending on your default branch)
   - **Script Path**: `Jenkinsfile` (default)

3. **Build Triggers** (Optional):
   - **Poll SCM**: Check this to poll repository for changes
     - Schedule: `H/5 * * * *` (every 5 minutes)
   - **GitHub hook trigger**: If using GitHub, configure webhook
   - **Build periodically**: Not recommended for this setup

4. **Pipeline Configuration**:
   - The pipeline will automatically:
     - Checkout code on git push to main/master
     - Build Docker images for backend and frontend
     - Push images to Docker Hub
     - Deploy using docker-compose
     - Clean up old images

## Pipeline Stages

The pipeline consists of the following stages:

1. **Checkout**: Clones the repository
2. **Setup**: Extracts Docker Hub username and git commit hash
3. **Build Docker Images**: Builds backend and frontend images in parallel
4. **Push to Docker Hub**: Pushes images with commit hash and latest tags
5. **Deploy**: Stops old containers, pulls latest images, and starts services
6. **Cleanup**: Removes old Docker images (keeps last 5 versions)

## Docker Hub Image Naming

Images are pushed to Docker Hub with the following naming convention:

- **Backend**: `{dockerhub-username}/customer-accounts-backend:{commit-hash}` and `:latest`
- **Frontend**: `{dockerhub-username}/customer-accounts-frontend:{commit-hash}` and `:latest`

Example:
- `myusername/customer-accounts-backend:a1b2c3d`
- `myusername/customer-accounts-backend:latest`

## Deployment

The pipeline deploys the application on the Jenkins server using `docker-compose.deploy.yml`, which is automatically generated during deployment.

### Services Deployed:

- **PostgreSQL**: Port 5432
- **Backend API**: Port 3001
- **Frontend**: Port 80

### Access Points:

- Frontend: `http://localhost` or `http://{jenkins-server-ip}`
- Backend API: `http://localhost:3001` or `http://{jenkins-server-ip}:3001`
- Backend Health Check: `http://localhost:3001/health`

## Troubleshooting

### Issue: Docker permission denied

**Solution**: Ensure Jenkins user is in docker group:
```bash
sudo usermod -aG docker jenkins
sudo systemctl restart jenkins
```

### Issue: Cannot connect to Docker daemon

**Solution**: Verify Docker is running:
```bash
sudo systemctl status docker
sudo systemctl start docker
```

### Issue: Docker Hub login fails

**Solution**: 
- Verify credentials ID matches `dockerhub-credentials`
- Check username and password/token are correct
- Ensure Docker Hub account has access to push images

### Issue: Port already in use

**Solution**: 
- Check if containers are already running: `docker ps`
- Stop existing containers: `docker-compose -f docker-compose.deploy.yml down`
- Or change ports in `docker-compose.deploy.yml` (requires modifying Jenkinsfile)

### Issue: Health check fails

**Solution**:
- Check backend logs: `docker logs customer_accounts_backend`
- Verify database is running: `docker ps | grep postgres`
- Check network connectivity: `docker network ls`

### Issue: Images not found during deployment

**Solution**:
- Verify images were pushed to Docker Hub
- Check Docker Hub repository visibility (public/private)
- Ensure Docker Hub credentials are correct
- Verify image names match exactly

## Manual Deployment (If Needed)

If you need to deploy manually without Jenkins:

```bash
# Login to Docker Hub
docker login

# Pull latest images
docker pull {dockerhub-username}/customer-accounts-backend:latest
docker pull {dockerhub-username}/customer-accounts-frontend:latest

# Stop existing containers
docker-compose -f docker-compose.deploy.yml down

# Start services
docker-compose -f docker-compose.deploy.yml up -d

# Check status
docker-compose -f docker-compose.deploy.yml ps
```

## Monitoring

### View Pipeline Logs:
- Go to Jenkins job → Click on build number → **Console Output**

### View Container Logs:
```bash
# Backend logs
docker logs customer_accounts_backend

# Frontend logs
docker logs customer_accounts_frontend

# Database logs
docker logs customer_accounts_db

# All services
docker-compose -f docker-compose.deploy.yml logs -f
```

### Check Container Status:
```bash
docker-compose -f docker-compose.deploy.yml ps
```

## Security Considerations

1. **Docker Hub Credentials**: Use access tokens instead of passwords
2. **Database Password**: Consider using Jenkins secrets for database credentials
3. **Network Security**: Ensure ports are not exposed to public internet if not needed
4. **Image Scanning**: Consider adding image vulnerability scanning to pipeline
5. **Secrets Management**: Use Jenkins Credentials Store for all sensitive data

## Customization

### Change Image Names:

Edit `Jenkinsfile` environment variables:
```groovy
BACKEND_IMAGE_NAME = 'your-backend-name'
FRONTEND_IMAGE_NAME = 'your-frontend-name'
```

### Change Credentials ID:

Edit `Jenkinsfile`:
```groovy
DOCKERHUB_CREDENTIALS_ID = 'your-credentials-id'
```

### Modify Cleanup Policy:

Edit the cleanup stage in `Jenkinsfile` to keep more/fewer image versions.

## Support

For issues or questions:
1. Check Jenkins console output for detailed error messages
2. Review Docker logs for application-specific errors
3. Verify all prerequisites are met
4. Check Jenkins and Docker versions compatibility

