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
    }

    post {
        success {
            echo 'CI Pipeline: SUCCESS - Maven, SonarQube and Docker completed!'
        }
        failure {
            echo 'CI Pipeline: FAILED'
        }
    }
}
