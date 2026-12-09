// Despliegue de Ferret Cafe en integradora (test y prod), con el patron de `balance` y `deepstreak`:
// un job por entorno (rama test -> ferret-test, rama prod -> ferret-prod), backend y frontend en el
// mismo repositorio, la base en la Postgres compartida y la ruta publica en el Nginx central.
// Las variables viven en una credencial "Secret file" `ferret-<entorno>` (formato: deploy.env.example).
//
// Todo se compila DENTRO de Docker (los Dockerfile ya lo hacen): el Jenkins del servidor no tiene
// Java 25 ni Node, asi que no se corre ./mvnw ni npm en el host.
pipeline {
    agent any

    options {
        disableConcurrentBuilds()
    }

    environment {
        PROYECTO = 'ferret'
        COMPOSE_FILE = 'docker-compose.deploy.yml'
    }

    stages {
        stage('Preparar') {
            steps {
                script {
                    def rama = (env.GIT_BRANCH ?: '').replaceFirst(/^origin\//, '')
                    if (!(rama in ['test', 'prod'])) {
                        error("Solo se despliegan las ramas test y prod (rama recibida: '${rama}')")
                    }
                    env.ENTORNO = rama
                    env.COMPOSE_PROJECT_NAME = "${env.PROYECTO}-${rama}"
                    echo "Desplegando ${env.PROYECTO} en ${rama} (proyecto compose: ${env.COMPOSE_PROJECT_NAME})"
                }
            }
        }

        stage('Despliegue') {
            environment {
                // Credencial de Jenkins de tipo "Secret file": ferret-test o ferret-prod
                ENV_FILE = credentials("ferret-${env.ENTORNO}")
            }
            stages {
                stage('Validar credencial') {
                    steps {
                        // Evita desplegar el entorno equivocado si la credencial tiene el .env de otro
                        sh '''
                            set +x
                            ENTORNO_CREDENCIAL=$(grep -E '^ENV_ENTORNO=' "${ENV_FILE}" | cut -d= -f2 | tr -d '[:space:]')
                            if [ "${ENTORNO_CREDENCIAL}" != "${ENTORNO}" ]; then
                                echo "La credencial ferret-${ENTORNO} tiene ENV_ENTORNO=${ENTORNO_CREDENCIAL}; se esperaba ${ENTORNO}. Revisa el .env subido."
                                exit 1
                            fi
                            set -a
                            . "${ENV_FILE}"
                            set +a
                            if [ -z "${ENV_DB_PASS:-}" ] || [ -z "${ENV_JWT_SECRET:-}" ] || [ -z "${ENV_SUPERADMIN_PASSWORD:-}" ]; then
                                echo "Faltan secretos obligatorios en la credencial ferret-${ENTORNO}"
                                exit 1
                            fi
                            if [ "${ENV_DB_PASS}" = "cambia-esto" ] || [ "${ENV_JWT_SECRET}" = "cambia-esto" ] || [ "${ENV_SUPERADMIN_PASSWORD}" = "cambia-esto" ]; then
                                echo "La credencial ferret-${ENTORNO} todavía contiene valores de ejemplo"
                                exit 1
                            fi
                            if [ "${#ENV_JWT_SECRET}" -lt 32 ]; then
                                echo "ENV_JWT_SECRET debe tener al menos 32 caracteres"
                                exit 1
                            fi
                            echo "Credencial ferret-${ENTORNO} correcta"
                        '''
                    }
                }
                stage('Detener servicios') {
                    steps {
                        sh '''
                            docker compose -p ${COMPOSE_PROJECT_NAME} -f ${COMPOSE_FILE} --env-file ${ENV_FILE} down
                        '''
                    }
                }
                stage('Eliminar imagenes') {
                    steps {
                        // Solo las imagenes de este proyecto y entorno (ferret-backend:<entorno>, ferret-frontend:<entorno>)
                        sh '''
                            IMAGES=$(docker compose -p ${COMPOSE_PROJECT_NAME} -f ${COMPOSE_FILE} --env-file ${ENV_FILE} config --images | grep '^ferret-' | sort -u)
                            for IMAGE in $IMAGES; do
                                echo "Eliminando imagen: $IMAGE"
                                docker rmi "$IMAGE" || true
                            done
                        '''
                    }
                }
                stage('Preparar base de datos') {
                    steps {
                        echo 'Preparando usuario y schema en la Postgres de integradora...'
                        // set +x: la contrasena del proyecto no debe aparecer en el log
                        sh '''
                            set +x
                            set -a; . "${ENV_FILE}"; set +a
                            sh infra/integradora/postgres/preparar-esquema.sh
                        '''
                    }
                }
                stage('Construir proyecto') {
                    steps {
                        // Un proyecto a la vez: el servidor tiene poca memoria (Maven y Vite son pesados).
                        // El candado es compartido por todos los jobs de integradora.
                        sh '''
                            echo "Esperando turno para construir (candado de integradora)..."
                            flock -w 3600 /var/lib/jenkins/integradora-build.lock sh -c '
                                set -e
                                docker compose --parallel 1 -p ${COMPOSE_PROJECT_NAME} -f ${COMPOSE_FILE} --env-file ${ENV_FILE} build --no-cache ferret-backend ferret-frontend
                                docker image prune -f || echo "Limpieza de imagenes omitida"
                            '
                        '''
                    }
                }
                stage('Levantar servicios') {
                    steps {
                        sh '''
                            docker compose -p ${COMPOSE_PROJECT_NAME} -f ${COMPOSE_FILE} --env-file ${ENV_FILE} up -d
                        '''
                    }
                }
                stage('Verificar') {
                    steps {
                        echo 'Esperando a que el backend este sano (Spring tarda en arrancar)...'
                        sh '''
                            set +x
                            for i in $(seq 1 36); do
                                STATUS=$(docker inspect --format '{{.State.Health.Status}}' ferret-${ENTORNO}-servicios 2>/dev/null || echo desconocido)
                                echo "Estado del backend: $STATUS"
                                if [ "$STATUS" = "healthy" ]; then
                                    docker exec ferret-${ENTORNO}-cliente wget -q -O - http://127.0.0.1/ | grep -q 'id="root"' && echo "Frontend sirviendo index.html"
                                    docker compose -p ${COMPOSE_PROJECT_NAME} -f ${COMPOSE_FILE} --env-file ${ENV_FILE} ps
                                    exit 0
                                fi
                                sleep 5
                            done
                            echo "El backend no quedo sano a tiempo"
                            docker compose -p ${COMPOSE_PROJECT_NAME} -f ${COMPOSE_FILE} --env-file ${ENV_FILE} logs --tail=80 ferret-backend
                            exit 1
                        '''
                    }
                }
            }
        }
    }

    post {
        success { echo "Construccion del proyecto finalizada con exito (${env.ENTORNO})" }
        failure { echo 'Error durante la construccion del proyecto' }
    }
}
