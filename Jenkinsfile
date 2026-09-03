pipeline {
    agent any

    environment {
        AWS_REGION     = 'ap-southeast-1'
        ECR_REGISTRY   = '154931139523.dkr.ecr.ap-southeast-1.amazonaws.com'
        ECR_REPO       = 'do2603/dii'
        IMAGE_TAG      = "cms-backend-${env.BUILD_NUMBER}"
        NAMESPACE      = 'lamduy-ns'
        DEPLOYMENT     = 'cms-backend'
        CONTAINER_NAME = 'cms-backend'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build Docker Image') {
            steps {
                sh "docker build -t ${ECR_REGISTRY}/${ECR_REPO}:${IMAGE_TAG} ."
            }
        }

        stage('Push to ECR') {
            steps {
                sh """
                    aws ecr get-login-password --region ${AWS_REGION} | \
                    docker login --username AWS --password-stdin ${ECR_REGISTRY}
                    docker push ${ECR_REGISTRY}/${ECR_REPO}:${IMAGE_TAG}
                """
            }
        }

        stage('Deploy to EKS') {
            steps {
                sh """
                    kubectl set image deployment/${DEPLOYMENT} \
                    ${CONTAINER_NAME}=${ECR_REGISTRY}/${ECR_REPO}:${IMAGE_TAG} \
                    -n ${NAMESPACE}
                    kubectl rollout status deployment/${DEPLOYMENT} -n ${NAMESPACE}
                """
            }
        }
    }

    post {
        success {
            echo "Deploy thành công: ${IMAGE_TAG}"
        }
        failure {
            echo "Build/Deploy thất bại"
        }
    }
}
