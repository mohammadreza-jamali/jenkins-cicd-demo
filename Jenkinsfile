// Jenkins Pipeline başlangıcı.
pipeline {

    // Pipeline uygun bir Jenkins executor üzerinde çalışır.
    agent any

    // Jenkins'in otomatik checkout yapmasını engeller.
    options {
        skipDefaultCheckout(true)
    }

    // Pipeline genelinde kullanılacak değişkenler.
    environment {

        // Oluşturacağımız Docker image'ın adı.
        IMAGE_NAME = 'jenkins-cicd-demo'
    }

    stages {

        // ==========================================
        // STAGE 1 - CHECKOUT
        // ==========================================

        stage('Checkout') {

            steps {

                echo 'STAGE 1: GitHub kodlari aliniyor...'

                // GitHub repository'sinden kodları çeker.
                checkout scm

                // Çekilen dosyaları listeler.
                sh 'ls -la'

                echo 'STAGE 1: Checkout tamamlandi.'
            }
        }

        // ==========================================
        // STAGE 2 - BUILD
        // ==========================================

        stage('Build') {

            steps {

                echo 'STAGE 2: Docker image olusturuluyor...'

                // Docker image oluşturuyoruz.
                sh '''
                    docker build \
                      -t ${IMAGE_NAME}:${BUILD_NUMBER} .
                '''

                // Oluşturduğumuz Docker image'ı listeliyoruz.
                sh 'docker images jenkins-cicd-demo'

                echo 'STAGE 2: Docker image basariyla olusturuldu.'
            }
        }

        // ==========================================
        // STAGE 3 - TEST
        // ==========================================

        stage('Test') {

            steps {

                echo 'STAGE 3: Testler calistiriliyor...'

                // Testler için ayrı bir Docker image oluşturuyoruz.
                sh '''
                    docker build \
                    -f Dockerfile.test \
                    -t jenkins-cicd-demo-test:${BUILD_NUMBER} .
                '''

                // Oluşturduğumuz test image'ını çalıştırıyoruz.
                sh '''
                    docker run --rm \
                    jenkins-cicd-demo-test:${BUILD_NUMBER}
                '''

                echo 'STAGE 3: Testler basariyla tamamlandi.'
            }
        }

        // ==========================================
        // STAGE 4 - DEPLOY
        // ==========================================

        stage('Deploy') {

            steps {

                echo 'STAGE 4: Deployment basliyor...'

                // Docker Hub bilgileri ve cluster erişimi Jenkins Credentials'tan alınır; Jenkinsfile'da sır tutulmaz.
                // kubectl, KUBECONFIG değişkenindeki geçici dosyayı otomatik kullanır; stage bitince Jenkins dosyayı siler.
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-creds',
                        usernameVariable: 'DH_USER',
                        passwordVariable: 'DH_TOKEN'
                    ),
                    file(credentialsId: 'kubeconfig', variable: 'KUBECONFIG')
                ]) {
                    sh '''
                        set -e

                        IMAGE="$DH_USER/jenkins-cicd-demo:$BUILD_NUMBER"

                        # Build Stage'inde oluşturduğumuz image'ı Docker Hub'a gönderiyoruz.
                        echo "$DH_TOKEN" | docker login -u "$DH_USER" --password-stdin
                        docker tag "jenkins-cicd-demo:$BUILD_NUMBER" "$IMAGE"
                        docker push "$IMAGE"
                        docker logout

                        # İlk deploy ve sonraki Rolling Update işlemleri
                        kubectl apply -f kubernetes/namespace.yml
                        sed "s|IMAGE_PLACEHOLDER|$IMAGE|g" \
                          kubernetes/deployment.yml | kubectl apply -f -
                        kubectl apply -f kubernetes/service.yml

                        # Yeni Pod'lar hazır olana kadar bekliyoruz; süre aşılırsa stage başarısız olur.
                        kubectl rollout status deployment/jenkins-demo-app \
                          -n devops-egitim --timeout=300s
                    '''
                }

                echo 'STAGE 4: Deployment basariyla tamamlandi.'
            }
        }
        
    }

    // Pipeline tamamlandıktan sonra çalışacak işlemler.
    post {

        success {
            echo 'PIPELINE SUCCESS: Tum stage islemleri basarili.'
        }

        failure {
            echo 'PIPELINE FAILED: Console Output loglarini kontrol edin.'
        }
    }
}