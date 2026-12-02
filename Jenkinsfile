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
                        # 1. Copy the backend code into the web folder
                        sudo rm -rf /var/www/hospital/BackendServer
                        sudo cp -r . /var/www/hospital/BackendServer
                        
                        # 2. Install dependencies in the new location
                        cd /var/www/hospital/BackendServer
                        sudo npm install
                        
                        # 3. Start the backend using PM2
                        sudo pm2 restart hospital-backend || sudo pm2 start npm --name "hospital-backend" -- start
                        sudo pm2 save
                    '''
                }
            }
        }
    }
}