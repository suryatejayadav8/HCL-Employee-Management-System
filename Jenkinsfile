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
            echo 'CI Pipeline: SUCCESS - Maven build and Docker image build completed!'
        }
        failure {
            echo 'CI Pipeline: FAILED'
        }
    }
}
