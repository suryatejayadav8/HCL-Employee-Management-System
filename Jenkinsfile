pipeline {
    agent any

    tools {
        maven 'Maven-3.9.9'
    }

    stages {
        stage('Maven Build') {
            steps {
                dir('backend') {
                    sh 'mvn -B clean package'
                }
            }
        }

        stage('SonarQube Analysis') {
            steps {
                withSonarQubeEnv('SonarQube') {
                    withCredentials([string(
                        credentialsId: 'sonarqube-token',
                        variable: 'SONAR_TOKEN'
                    )]) {
                        dir('backend') {
                            sh '''
                                mvn -B org.sonarsource.scanner.maven:sonar-maven-plugin:3.11.0.3922:sonar \
                                  -Dsonar.projectKey=peopledesk-ems \
                                  -Dsonar.host.url="$SONAR_HOST_URL" \
                                  -Dsonar.login="$SONAR_TOKEN"
                            '''
                        }
                    }
                }
            }
        }

        stage('Docker Build') {
            steps {
                dir('backend') {
                    sh '''
                        docker build \
                          -t peopledesk-backend:${BUILD_NUMBER} \
                          -t peopledesk-backend:latest .
                    '''
                }
            }
        }

        stage('Verify Docker Image') {
            steps {
                sh 'docker images peopledesk-backend'
            }
        }

        stage('Deploy to Docker') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'ems-db-credentials',
                    usernameVariable: 'DB_USERNAME',
                    passwordVariable: 'DB_PASSWORD'
                )]) {
                    sh '''
                        set -e

                        echo "Stopping previous backend container..."
                        docker rm -f peopledesk-backend 2>/dev/null || true

                        echo "Deploying new backend image..."

                        docker run -d \
                          --name peopledesk-backend \
                          --restart unless-stopped \
                          -p 8083:8082 \
                          -e DB_URL='jdbc:mysql://host.docker.internal:3306/ems_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC' \
                          -e DB_USERNAME="$DB_USERNAME" \
                          -e DB_PASSWORD="$DB_PASSWORD" \
                          peopledesk-backend:${BUILD_NUMBER}

                        echo "Waiting for backend container..."
                        sleep 10

                        docker ps --filter name=peopledesk-backend

                        echo "Deployment command completed."
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'CI/CD SUCCESS - Maven, SonarQube, Docker build and deployment completed!'
        }
        failure {
            echo 'CI/CD FAILED - Check the failed pipeline stage.'
        }
    }
}
