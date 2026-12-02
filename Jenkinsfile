pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        skipDefaultCheckout(true)
    }

    environment {
        // IMPORTANT: Ensure your backend runs on port 5000, or change this number.
        VITE_API_URL = 'http://3.27.254.233:5000/api'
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

        stage('Install & Deploy Backend') {
            steps {
                dir('BackendServer') {
                    sh '''
                        npm install
                        # Restarts backend if running, otherwise starts it via pm2
                        pm2 restart hospital-backend || pm2 start npm --name "hospital-backend" -- start
                        pm2 save
                    '''
                }
            }
        }
    }
}