pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    environment {
        // Las credenciales reales se configuran en Jenkins, nunca en este archivo.
        BUILD_DOCKER_IMAGES = "${env.BUILD_DOCKER_IMAGES ?: 'false'}"
    }

    stages {
        stage('Backend: compilar y probar') {
            steps {
                dir('backend') {
                    sh './mvnw -B clean test'
                    sh './mvnw -B -DskipTests package'
                }
            }
            post {
                always {
                    junit allowEmptyResults: true, testResults: 'backend/target/surefire-reports/*.xml'
                }
            }
        }

        stage('Frontend: compilar') {
            steps {
                dir('frontend') {
                    sh 'npm ci'
                    sh 'npm run build'
                }
            }
        }

        stage('Construir imágenes Docker') {
            when {
                expression { env.BUILD_DOCKER_IMAGES == 'true' }
            }
            steps {
                sh 'docker compose build'
            }
        }

        stage('Preparar despliegue') {
            steps {
                echo 'Artefactos listos. El despliegue a AWS EC2 se configurará en una etapa posterior.'
                echo 'No se incluyen credenciales AWS, DuckDNS, Nginx ni Certbot en este pipeline base.'
            }
        }
    }

    post {
        success {
            echo 'Ferret Café: pipeline completado correctamente.'
        }
        failure {
            echo 'Ferret Café: revisar los reportes de pruebas y los logs de compilación.'
        }
    }
}
