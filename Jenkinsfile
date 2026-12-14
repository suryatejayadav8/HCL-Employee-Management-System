pipeline {
    agent any

    tools {
        maven 'Maven-3.9.9'
    }

    stages {
        stage('Build') {
            steps {
                dir('backend') {
                    sh 'mvn -B clean package'
                }
            }
        }

        stage('Build Result') {
            steps {
                echo 'PeopleDesk backend build completed successfully!'
            }
        }
    }

    post {
        success {
            echo 'CI Pipeline: SUCCESS'
        }
        failure {
            echo 'CI Pipeline: FAILED'
        }
    }
}
