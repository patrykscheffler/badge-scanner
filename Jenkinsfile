pipeline {
  agent {
    docker {
      image 'docker:node'
      args '-v /var/run/docker.sock:/var/run/docker.sock'
    }
  }

  environment {
    ENV_FILE = credentials('identi-scanner-env')
    EXPO_CLI_PASSWORD = credentials('expo-cli-identi-password')
  }

  stages {
    stage('Start') {
      steps {
        slackSend (color: 'warning', message: "STARTED: Job ${env.JOB_NAME} [${env.BUILD_NUMBER}] (<${env.RUN_DISPLAY_URL}|Open>)")
      }
    }

    stage('Build') {
      steps {
        sh 'yarn install --frozen-lockfile'
      }
    }

    stage ('Publish') {
      when {
        branch 'master'
      }
      steps {
        sh "cp \$ENV_FILE .env"
        sh "expo login --non-interactive -u identi-scanner"
        sh "source .env && eas update --branch preview --auto --non-interactive"
      }
    }

    stage ('Clean') {
      steps {
        sh "yarn cache clean"
        sh "rm -rf node_modules"
      }
    }

  }
  
  post {
    success {
      slackSend (color: 'good', message: "SUCCESSFUL: Job ${env.JOB_NAME} [${env.BUILD_NUMBER}] (<${env.RUN_DISPLAY_URL}|Open>)")
    }

    failure {
      slackSend (color: 'danger', message: "FAILED: Job ${env.JOB_NAME} [${env.BUILD_NUMBER}] (<${env.RUN_DISPLAY_URL}|Open>)")
    }
  }
}