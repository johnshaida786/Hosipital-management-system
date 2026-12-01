
pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        skipDefaultCheckout(true)
    }

    environment {
        VITE_API_URL = 'http://3.27.254.233/api'
    }

    stages {

        stage('Checkout Frontend') {
            steps {
                checkout scm
            }
        }

        stage('Checkout Backend') {
            steps {
                dir('BackendServer') {
                    git branch: 'main',
                        url: 'https://github.com/johnshaida786/BackendServer.git'
                }
            }
        }

        stage('Check Node.js') {
            steps {
                sh '''
                    node --version
                    npm --version
                '''
            }
        }

        stage('Install Frontend Dependencies') {
            steps {
                sh 'npm install'
            }
        }

        stage('Build Frontend') {
            steps {
                sh 'npm run build'
            }
        }

        stage('Archive Build') {
            steps {
                archiveArtifacts artifacts: 'dist/**',
                                 fingerprint: true
            }
        }

        stage('Deploy Frontend') {
            steps {
                sh '''
                    cp -r dist/. /var/www/hospital/
                    echo "Frontend deployed successfully"
                '''
            }
        }
    }
}
