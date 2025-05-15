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
    stage('Build') {
      steps {
        sh 'yarn install --frozen-lockfile'
      }
    }

    stage ('Development') {
      when {
        branch 'master'
      }
      steps {
        sh "cp \$ENV_FILE .env"
        sh "expo login --non-interactive -u identi-scanner"
        sh "source .env && eas update --branch preview --environment development --auto --non-interactive"
      }
    }

    stage ('Production') {
      when {
        branch 'production'
      }
      steps {
        sh "cp \$ENV_FILE .env"
        sh "expo login --non-interactive -u identi-scanner"
        sh "source .env && eas update --branch production --environment production --auto --non-interactive"
      }
    }

    stage ('Clean') {
      steps {
        sh "yarn cache clean"
        sh "rm -rf node_modules"
      }
    }
  }
}