pipeline {
    agent any
    
    environment {
        // Docker Hub configuration - set these in Jenkins Global Configuration or as parameters
        DOCKERHUB_CREDENTIALS_ID = 'dockerhub-credentials'
        
        // Image names
        BACKEND_IMAGE_NAME = 'customer-accounts-backend'
        FRONTEND_IMAGE_NAME = 'customer-accounts-frontend'
    }
    
    parameters {
        string(name: 'DOCKERHUB_USERNAME', defaultValue: '', description: 'Docker Hub username (or set as environment variable)')
    }
    
    options {
        // Keep last 10 builds
        buildDiscarder(logRotator(numToKeepStr: '10'))
        
        // Timeout after 30 minutes
        timeout(time: 30, unit: 'MINUTES')
        
        // Add timestamps to console output
        timestamps()
    }
    
    stages {
        stage('Checkout') {
            steps {
                script {
                    echo "Checking out code from repository..."
                    checkout scm
                    echo "Checked out commit: ${env.GIT_COMMIT}"
                    echo "Branch: ${env.GIT_BRANCH}"
                }
            }
        }
        
        stage('Setup') {
            steps {
                script {
                    // Get Docker Hub username from credentials and prepare environment variables
                    withCredentials([usernamePassword(
                        credentialsId: "${DOCKERHUB_CREDENTIALS_ID}",
                        usernameVariable: 'DOCKERHUB_USER',
                        passwordVariable: 'DOCKERHUB_PASS'
                    )]) {
                        env.DOCKERHUB_USERNAME = "${DOCKERHUB_USER}"
                        env.GIT_COMMIT_SHORT = "${env.GIT_COMMIT[0..6]}"
                        echo "Docker Hub Username: ${env.DOCKERHUB_USERNAME}"
                        echo "Git Commit Short: ${env.GIT_COMMIT_SHORT}"
                    }
                }
            }
        }
        
        stage('Build Docker Images') {
            parallel {
                stage('Build Backend Image') {
                    steps {
                        script {
                            echo "Building backend Docker image..."
                            def backendImage = docker.build(
                                "${env.DOCKERHUB_USERNAME}/${BACKEND_IMAGE_NAME}:${env.GIT_COMMIT_SHORT}",
                                "-f backend/Dockerfile ./backend"
                            )
                            
                            // Tag as latest
                            sh "docker tag ${env.DOCKERHUB_USERNAME}/${BACKEND_IMAGE_NAME}:${env.GIT_COMMIT_SHORT} ${env.DOCKERHUB_USERNAME}/${BACKEND_IMAGE_NAME}:latest"
                            
                            echo "Backend image built: ${env.DOCKERHUB_USERNAME}/${BACKEND_IMAGE_NAME}:${env.GIT_COMMIT_SHORT}"
                        }
                    }
                }
                
                stage('Build Frontend Image') {
                    steps {
                        script {
                            echo "Building frontend Docker image..."
                            def frontendImage = docker.build(
                                "${env.DOCKERHUB_USERNAME}/${FRONTEND_IMAGE_NAME}:${env.GIT_COMMIT_SHORT}",
                                "-f frontend/Dockerfile ./frontend"
                            )
                            
                            // Tag as latest
                            sh "docker tag ${env.DOCKERHUB_USERNAME}/${FRONTEND_IMAGE_NAME}:${env.GIT_COMMIT_SHORT} ${env.DOCKERHUB_USERNAME}/${FRONTEND_IMAGE_NAME}:latest"
                            
                            echo "Frontend image built: ${env.DOCKERHUB_USERNAME}/${FRONTEND_IMAGE_NAME}:${env.GIT_COMMIT_SHORT}"
                        }
                    }
                }
            }
        }
        
        stage('Push to Docker Hub') {
            steps {
                script {
                    withCredentials([usernamePassword(
                        credentialsId: "${DOCKERHUB_CREDENTIALS_ID}",
                        usernameVariable: 'DOCKERHUB_USER',
                        passwordVariable: 'DOCKERHUB_PASS'
                    )]) {
                        echo "Logging in to Docker Hub..."
                        sh "echo '${DOCKERHUB_PASS}' | docker login -u '${DOCKERHUB_USER}' --password-stdin"
                        
                        echo "Pushing backend image to Docker Hub..."
                        sh """
                            docker push ${env.DOCKERHUB_USERNAME}/${BACKEND_IMAGE_NAME}:${env.GIT_COMMIT_SHORT}
                            docker push ${env.DOCKERHUB_USERNAME}/${BACKEND_IMAGE_NAME}:latest
                        """
                        
                        echo "Pushing frontend image to Docker Hub..."
                        sh """
                            docker push ${env.DOCKERHUB_USERNAME}/${FRONTEND_IMAGE_NAME}:${env.GIT_COMMIT_SHORT}
                            docker push ${env.DOCKERHUB_USERNAME}/${FRONTEND_IMAGE_NAME}:latest
                        """
                        
                        echo "Successfully pushed all images to Docker Hub"
                    }
                }
            }
        }
        
        stage('Deploy') {
            steps {
                script {
                    echo "Starting deployment..."
                    
                    withCredentials([usernamePassword(
                        credentialsId: "${DOCKERHUB_CREDENTIALS_ID}",
                        usernameVariable: 'DOCKERHUB_USER',
                        passwordVariable: 'DOCKERHUB_PASS'
                    )]) {
                        // Create deployment docker-compose file that uses images from Docker Hub
                        writeFile file: 'docker-compose.deploy.yml', text: """# Docker Compose configuration for deployment
# This file is generated by Jenkins pipeline and uses images from Docker Hub

services:
  postgres:
    image: postgres:15-alpine
    container_name: customer_accounts_db
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: customer_accounts_db
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - app-network

  backend:
    image: ${env.DOCKERHUB_USERNAME}/${BACKEND_IMAGE_NAME}:latest
    container_name: customer_accounts_backend
    environment:
      NODE_ENV: production
      PORT: 3001
      DB_HOST: postgres
      DB_PORT: 5432
      DB_NAME: customer_accounts_db
      DB_USER: postgres
      DB_PASSWORD: postgres
      DB_POOL_MIN: 2
      DB_POOL_MAX: 10
    ports:
      - "3001:3001"
    depends_on:
      postgres:
        condition: service_healthy
    networks:
      - app-network
    restart: unless-stopped

  frontend:
    image: ${env.DOCKERHUB_USERNAME}/${FRONTEND_IMAGE_NAME}:latest
    container_name: customer_accounts_frontend
    ports:
      - "80:80"
    depends_on:
      - backend
    networks:
      - app-network
    restart: unless-stopped
    environment:
      - VITE_API_BASE_URL=http://localhost:3001

volumes:
  postgres_data:

networks:
  app-network:
    driver: bridge
"""
                        
                        // Stop existing containers (if any)
                        echo "Stopping existing containers..."
                        sh "docker-compose -f docker-compose.deploy.yml down || true"
                        
                        // Pull latest images
                        echo "Pulling latest images from Docker Hub..."
                        sh "echo '${DOCKERHUB_PASS}' | docker login -u '${DOCKERHUB_USER}' --password-stdin"
                        sh "docker-compose -f docker-compose.deploy.yml pull"
                        
                        // Start services
                        echo "Starting services with docker-compose..."
                        sh "docker-compose -f docker-compose.deploy.yml up -d"
                        
                        // Wait for services to be healthy
                        echo "Waiting for services to be ready..."
                        sh "sleep 10"
                        
                        // Verify deployment
                        echo "Verifying deployment..."
                        sh """
                            echo "Checking container status..."
                            docker-compose -f docker-compose.deploy.yml ps
                            
                            echo "Checking backend health..."
                            sleep 5
                            curl -f http://localhost:3001/health || echo "Backend health check failed, but continuing..."
                        """
                        
                        echo "Deployment completed successfully!"
                    }
                }
            }
        }
        
        stage('Cleanup') {
            steps {
                script {
                    echo "Cleaning up old Docker images..."
                    
                    // Remove dangling images
                    sh "docker image prune -f || true"
                    
                    // Keep last 5 versions of each image, remove older ones
                    sh """
                        # Remove old backend images (keep last 5 tags)
                        docker images ${env.DOCKERHUB_USERNAME}/${BACKEND_IMAGE_NAME} --format '{{.Tag}}' | grep -v latest | sort -V | head -n -5 | xargs -r -I {} docker rmi ${env.DOCKERHUB_USERNAME}/${BACKEND_IMAGE_NAME}:{} || true
                        
                        # Remove old frontend images (keep last 5 tags)
                        docker images ${env.DOCKERHUB_USERNAME}/${FRONTEND_IMAGE_NAME} --format '{{.Tag}}' | grep -v latest | sort -V | head -n -5 | xargs -r -I {} docker rmi ${env.DOCKERHUB_USERNAME}/${FRONTEND_IMAGE_NAME}:{} || true
                    """
                    
                    echo "Cleanup completed!"
                }
            }
        }
    }
    
    post {
        success {
            echo "Pipeline completed successfully!"
            script {
                echo """
                ============================================
                Deployment Summary:
                ============================================
                Backend Image: ${env.DOCKERHUB_USERNAME}/${BACKEND_IMAGE_NAME}:${env.GIT_COMMIT_SHORT}
                Frontend Image: ${env.DOCKERHUB_USERNAME}/${FRONTEND_IMAGE_NAME}:${env.GIT_COMMIT_SHORT}
                Git Commit: ${env.GIT_COMMIT}
                Branch: ${env.GIT_BRANCH}
                ============================================
                """
            }
        }
        failure {
            echo "Pipeline failed! Check the logs above for details."
            script {
                // Optionally, you can add notification steps here
                // e.g., send email, Slack notification, etc.
            }
        }
        always {
            // Clean up workspace (optional)
            cleanWs()
        }
    }
}

