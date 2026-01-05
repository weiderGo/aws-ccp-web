import { Injectable, signal, computed } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { Question } from '../models/question.model';

export type Language = 'en' | 'zh';

export const translations = {
  en: {
    welcomeTitle: 'AWS Certified Cloud Practitioner',
    welcomeSubtitle: 'Exam Simulator',
    welcomeDescription: 'Test your knowledge with practice questions curated from the Cloud Practitioner Essentials course on AWS Skill Builder. Ready to begin?',
    startQuiz: 'Start Quiz',
    questionOf: 'Question {current} of {total}',
    awsCloudPractitioner: 'AWS Cloud Practitioner',
    previousQuestion: 'Previous',
    submitQuiz: 'Submit Quiz',
    nextQuestion: 'Next',
    quizComplete: 'Quiz Complete!',
    yourScore: 'Your Score:',
    congratsPass: 'Congratulations! You passed!',
    tryAgainFail: 'Keep trying! You need 70% to pass.',
    tryAgain: 'Try Again',
    hideReview: 'Hide Review',
    reviewAnswers: 'Review Answers',
    explanation: 'Explanation:',
    auth: {
      logout: 'Logout',
      loading: 'Loading...',
      login: {
        title: 'Sign In',
        welcomeBack: 'Welcome back! Please enter your details.',
        email: 'Email',
        password: 'Password',
        rememberMe: 'Remember me',
        submit: 'Sign In',
        forgotPassword: 'Forgot password?',
        noAccount: "Don't have an account?",
        register: 'Sign up',
        orContinueWith: 'Or continue with',
        googleSignIn: 'Sign in with Google'
      },
      register: {
        title: 'Create Account',
        shortTitle: 'Sign Up',
        subtitle: 'Get started with your free account.',
        email: 'Email',
        password: 'Password',
        confirmPassword: 'Confirm Password',
        submit: 'Create Account',
        hasAccount: 'Already have an account?',
        login: 'Sign in',
        success: 'Registration successful! Redirecting to login...'
      },
      validation: {
        emailRequired: 'Email is required',
        emailInvalid: 'Please enter a valid email',
        passwordRequired: 'Password is required',
        passwordMinLength: 'Password must be at least 8 characters',
        confirmPasswordRequired: 'Please confirm your password',
        passwordMismatch: 'Passwords do not match'
      },
      error: {
        loginFailed: 'Login failed. Please check your credentials.',
        registerFailed: 'Registration failed. Please try again.',
        googleAuthFailed: 'Google authentication failed.'
      }
    },
    questions: [
      {
        id: 1,
        text: 'Which of the following is a customer responsibility under the AWS shared responsibility model?',
        options: [
          'Managing the AWS global infrastructure',
          'Securing the network infrastructure',
          'Patching database software',
          'Configuring server-side encryption'
        ],
        correctAnswerIndex: 3,
        explanation: 'Under the shared responsibility model, the customer is responsible for security "in" the cloud, including customer data encryption and identity and access management. AWS is responsible for security "of" the cloud, including the hardware, software, networking, and facilities that run AWS Cloud services.'
      },
      // ... (other English questions remain the same)
      {
        id: 2,
        text: 'Which AWS service provides secure and resizable compute capacity in the cloud?',
        options: ['Amazon S3', 'Amazon EC2', 'Amazon VPC', 'AWS Lambda'],
        correctAnswerIndex: 1,
        explanation: 'Amazon Elastic Compute Cloud (EC2) is a web service that provides secure, resizable compute capacity in the cloud. It is designed to make web-scale cloud computing easier for developers.'
      },
      {
        id: 3,
        text: 'Which of the following is a key component of the AWS global infrastructure?',
        options: ['Region', 'Resource Group', 'Security Group', 'IAM Role'],
        correctAnswerIndex: 0,
        explanation: 'The AWS Global Infrastructure is built around Regions and Availability Zones (AZs). A Region is a physical location in the world where we have multiple Availability Zones.'
      },
      {
        id: 4,
        text: 'Which service is primarily used for creating a private network on AWS?',
        options: ['Amazon Route 53', 'AWS Direct Connect', 'Amazon VPC', 'Amazon S3'],
        correctAnswerIndex: 2,
        explanation: 'Amazon Virtual Private Cloud (VPC) lets you provision a logically isolated section of the AWS Cloud where you can launch AWS resources in a virtual network that you define.'
      },
      {
        id: 5,
        text: 'What is AWS Identity and Access Management (IAM) used for?',
        options: ['Securing your AWS account from unauthorized access', 'Monitoring application logs', 'Automatically scaling EC2 instances', 'Managing domain names'],
        correctAnswerIndex: 0,
        explanation: 'AWS Identity and Access Management (IAM) is a web service that helps you securely control access to AWS resources. You use IAM to control who is authenticated (signed in) and authorized (has permissions) to use resources.'
      },
      {
        id: 6,
        text: 'Which AWS service provides object storage?',
        options: ['Amazon EBS', 'Amazon EFS', 'Amazon S3', 'Amazon RDS'],
        correctAnswerIndex: 2,
        explanation: 'Amazon Simple Storage Service (S3) is an object storage service that offers industry-leading scalability, data availability, security, and performance.'
      },
      {
        id: 7,
        text: 'What is a key benefit of the pay-as-you-go pricing model in the AWS Cloud?',
        options: ['Lower Total Cost of Ownership (TCO)', 'Converting capital expenditure (CapEx) to operational expenditure (OpEx)', 'Fixed monthly costs', 'Requires long-term contracts'],
        correctAnswerIndex: 1,
        explanation: 'The pay-as-you-go model allows you to trade capital expense (such as data centers and physical servers) for variable operational expense, and only pay for individual services as you use them.'
      },
      {
        id: 8,
        text: 'Which AWS tool lets you create and manage a collection of related AWS resources using templates?',
        options: ['AWS CloudFormation', 'AWS OpsWorks', 'AWS Elastic Beanstalk', 'Amazon CloudWatch'],
        correctAnswerIndex: 0,
        explanation: 'AWS CloudFormation provides a common language for you to describe and provision all the infrastructure resources in your AWS and third-party applications in a safe, repeatable way.'
      },
      {
        id: 9,
        text: 'To securely connect your on-premises network to your AWS VPC, which service should you use?',
        options: ['Amazon S3 Transfer Acceleration', 'AWS VPN', 'Amazon EC2', 'AWS Shield'],
        correctAnswerIndex: 1,
        explanation: 'AWS Virtual Private Network (VPN) solutions establish secure connections between your on-premises networks, remote offices, client devices, and the AWS global network.'
      },
      {
        id: 10,
        text: 'What is a feature included in the AWS Enterprise Support plan that is not available in other plans?',
        options: ['24x7 customer service', 'AWS Trusted Advisor checks', 'Technical Account Manager (TAM)', 'Infrastructure event management'],
        correctAnswerIndex: 2,
        explanation: 'A Technical Account Manager (TAM) is a unique feature of the Enterprise Support plan. A TAM is your primary point of contact at AWS, providing guidance, architectural reviews, and ongoing communication to help you plan, deploy, and optimize your solutions.'
      }
    ]
  },
  zh: {
    welcomeTitle: 'AWS 認證雲端從業人員',
    welcomeSubtitle: '考試模擬器',
    welcomeDescription: '透過從 AWS Skill Builder 的雲端從業人員基礎課程中精選的練習題來測試您的知識。準備好開始了嗎？',
    startQuiz: '開始測驗',
    questionOf: '問題 {current} / {total}',
    awsCloudPractitioner: 'AWS 雲端從業人員',
    previousQuestion: '上一題',
    submitQuiz: '提交答案',
    nextQuestion: '下一題',
    quizComplete: '測驗完成！',
    yourScore: '您的分數：',
    congratsPass: '恭喜！您已通過！',
    tryAgainFail: '再接再厲！您需要達到 70% 才能通過。',
    tryAgain: '再試一次',
    hideReview: '隱藏回顧',
    reviewAnswers: '回顧答案',
    explanation: '說明：',
    auth: {
      logout: '登出',
      loading: '載入中...',
      login: {
        title: '登入',
        welcomeBack: '歡迎回來！請輸入您的帳戶資訊。',
        email: '電子郵件',
        password: '密碼',
        rememberMe: '記住我',
        submit: '登入',
        forgotPassword: '忘記密碼？',
        noAccount: '還沒有帳號？',
        register: '註冊',
        orContinueWith: '或使用以下方式繼續',
        googleSignIn: '使用 Google 帳號登入'
      },
      register: {
        title: '建立帳戶',
        shortTitle: '註冊',
        subtitle: '開始使用您的免費帳戶。',
        email: '電子郵件',
        password: '密碼',
        confirmPassword: '確認密碼',
        submit: '建立帳戶',
        hasAccount: '已經有帳號了？',
        login: '登入',
        success: '註冊成功！將為您導向登入頁面...'
      },
      validation: {
        emailRequired: '電子郵件為必填項目',
        emailInvalid: '請輸入有效的電子郵件地址',
        passwordRequired: '密碼為必填項目',
        passwordMinLength: '密碼長度至少需 8 個字元',
        confirmPasswordRequired: '請再次輸入密碼以確認',
        passwordMismatch: '兩次輸入的密碼不相符'
      },
      error: {
        loginFailed: '登入失敗，請檢查您的帳號密碼。',
        registerFailed: '註冊失敗，請稍後再試。',
        googleAuthFailed: 'Google 驗證失敗。'
      }
    },
    questions: [
      {
        id: 1,
        text: '根據 AWS 責任共擔模型，客戶負責下列哪一項？',
        options: ['管理 AWS 全球基礎設施', '保護網路基礎設施', '修補資料庫軟體', '設定伺服器端加密'],
        correctAnswerIndex: 3,
        explanation: '根據責任共擔模型，客戶負責「雲中」的安全，包括客戶資料的加密和身份及存取管理。AWS 負責「雲的」安全，包括硬體、軟體、網路和執行 AWS 雲端服務的設施。'
      },
      {
        id: 2,
        text: '哪項 AWS 服務提供了一個安全且可調整大小的雲端運算容量？',
        options: ['Amazon S3', 'Amazon EC2', 'Amazon VPC', 'AWS Lambda'],
        correctAnswerIndex: 1,
        explanation: 'Amazon Elastic Compute Cloud (EC2) 是一種 Web 服務，可在雲端提供安全、可調整大小的運算容量。它旨在讓開發人員更輕鬆地進行 Web 規模的雲端運算。'
      },
      // ... (other Chinese questions remain the same)
      {
        id: 3,
        text: '以下哪項是 AWS 全球基礎設施的關鍵組成部分？',
        options: ['區域 (Region)', '資源群組 (Resource Group)', '安全群組 (Security Group)', 'IAM 角色 (IAM Role)'],
        correctAnswerIndex: 0,
        explanation: 'AWS 全球基礎設施圍繞著區域和可用區域 (AZ) 建立。一個區域是一個實體位置，我們在其中擁有多個可用區域。'
      },
      {
        id: 4,
        text: '哪項服務主要用於在 AWS 上建立私有網路？',
        options: ['Amazon Route 53', 'AWS Direct Connect', 'Amazon VPC', 'Amazon S3'],
        correctAnswerIndex: 2,
        explanation: 'Amazon Virtual Private Cloud (VPC) 可讓您在 AWS 雲端中佈建一個邏輯隔離的部分，您可以在您定義的虛擬網路中啟動 AWS 資源。'
      },
      {
        id: 5,
        text: 'AWS Identity and Access Management (IAM) 用於什麼？',
        options: ['保護您的 AWS 帳戶免於未經授權的存取', '監控應用程式日誌', '自動擴展 EC2 執行個體', '管理網域名稱'],
        correctAnswerIndex: 0,
        explanation: 'AWS Identity and Access Management (IAM) 是一種 Web 服務，可幫助您安全地控制對 AWS 資源的存取。您使用 IAM 來控制誰經過身份驗證（登入）和授權（擁有權限）來使用資源。'
      },
      {
        id: 6,
        text: '哪項 AWS 服務提供物件儲存？',
        options: ['Amazon EBS', 'Amazon EFS', 'Amazon S3', 'Amazon RDS'],
        correctAnswerIndex: 2,
        explanation: 'Amazon Simple Storage Service (S3) 是一種物件儲存服務，提供業界領先的可擴展性、資料可用性、安全性和效能。'
      },
      {
        id: 7,
        text: '在 AWS 雲端中，隨需付費定價模式的主要優勢是什麼？',
        options: ['降低總體擁有成本 (TCO)', '將資本支出 (CapEx) 轉換為營運支出 (OpEx)', '固定的每月成本', '需要長期合約'],
        correctAnswerIndex: 1,
        explanation: '隨需付費模式可讓您將資本支出（例如資料中心和實體伺服器）轉換為可變的營運支出，並且只為您使用的個別服務付費。'
      },
      {
        id: 8,
        text: '哪項 AWS 工具可讓您使用範本建立和管理一系列相關的 AWS 資源？',
        options: ['AWS CloudFormation', 'AWS OpsWorks', 'AWS Elastic Beanstalk', 'Amazon CloudWatch'],
        correctAnswerIndex: 0,
        explanation: 'AWS CloudFormation 提供一種通用語言，讓您以安全、可重複的方式描述和佈建 AWS 和第三方應用程式的所有基礎設施資源。'
      },
      {
        id: 9,
        text: '若要將本地網路安全地連接到您的 AWS VPC，您應該使用哪項服務？',
        options: ['Amazon S3 Transfer Acceleration', 'AWS VPN', 'Amazon EC2', 'AWS Shield'],
        correctAnswerIndex: 1,
        explanation: 'AWS Virtual Private Network (VPN) 解決方案可在您的本地網路、遠端辦公室、用戶端裝置和 AWS 全球網路之間建立安全連線。'
      },
      {
        id: 10,
        text: '哪項是 AWS 企業級支援計劃中包含的，但其他計劃沒有的獨有功能？',
        options: ['24x7 客戶服務', 'AWS Trusted Advisor 檢查', '技術客戶經理 (TAM)', '基礎設施事件管理'],
        correctAnswerIndex: 2,
        explanation: '技術客戶經理 (TAM) 是企業級支援計劃的獨有功能。TAM 是您在 AWS 的主要聯絡人，提供指導、架構審查和持續溝通，以幫助您規劃、部署和優化您的解決方案。'
      }
    ]
  }
};


@Injectable({
  providedIn: 'root',
})
export class LanguageService {
  readonly currentLang = signal<Language>('en');

  // Expose signal as an observable for components that need to react to changes.
  readonly currentLang$ = toObservable(this.currentLang);

  readonly strings = computed(() => translations[this.currentLang()]);

  setLang(lang: Language) {
    this.currentLang.set(lang);
  }
}
