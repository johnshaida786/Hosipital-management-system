pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        skipDefaultCheckout(true)
    }

    environment {
        VITE_API_URL = 'http://3.27.254.233:5000/api'
    }

    stages {
        stage('Checkout Frontend') {
            steps { checkout scm }
        }

        stage('Checkout Backend') {
            steps {
                dir('BackendServer') {
                    git branch: 'main', url: 'https://github.com/johnshaida786/BackendServer.git'
                }
            }
        }

        stage('Build Frontend') {
            steps {
                sh 'npm install'
                sh 'npm run build'
            }
        }

        stage('Deploy Frontend') {
            steps {
                sh 'sudo cp -r dist/. /var/www/hospital/'
            }
        }

     stage('Deploy Backend') {
            steps {
                dir('BackendServer') {
                    sh '''
                        sudo mkdir -p /var/www/hospital/BackendServer
                        sudo cp -a . /var/www/hospital/BackendServer/
                        
                        cd /var/www/hospital/BackendServer
                        sudo npm install
                        
                        # Force the environment variables and restart
                        sudo pm2 delete hospital-backend || true
                        sudo CLIENT_URL="http://3.27.254.233" JWT_SECRET="X8kL2mP9qR4tW7yZ1aB3cD6eF5gH0jK1" DB_CA_PATH="/var/www/hospital/BackendServer/certs/ca.pem" pm2 start npm --name "hospital-backend" -- start
                        sudo pm2 save
                    '''
                }
            }
        }
    }
}