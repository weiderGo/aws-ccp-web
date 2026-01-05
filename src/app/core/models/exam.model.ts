/**
 * Exam Models - Based on FastAPI backend schemas
 * Aligned with AWS_CCP_Exam_Simulator_系統說明文件.md specification
 */

// ===== Request Types =====

export type ExamMode = 'MOCK' | 'PRACTICE' | 'WRONG_REVIEW';

export interface LoadQuestionsRequest {
    examMode: ExamMode;
    questionCount: number;
    language?: 'en' | 'zh-TW';
    categories?: string[] | null;
}

// API Request format - matches backend schema
export interface SubmitAnswer {
    questionId: string;
    selectedAnswer: string;  // "A" or "B,C" - comma-separated for multiple
    isMarked: boolean;
}

export interface SubmitExamRequest {
    examSessionId: string;
    answers: SubmitAnswer[];
    timeSpent: number;
}

export interface SaveProgressRequest {
    examSessionId: string;
    currentQuestionNo: number;
    answers: SubmitAnswer[];
    timeRemaining: number;
}

// ===== Response Types =====

export interface LoadQuestionsResponseData {
    examSessionId: string;
    examMode: ExamMode;
    timeLimit: number | null;  // seconds, null for practice mode
    totalQuestions: number;
    questions: ExamQuestion[];
}

export interface SubmitExamResponseData {
    examRecordId: string;
    score: number;
    totalQuestions: number;
    correctCount: number;
    wrongCount: number;
    isPassed: boolean;
    passingScore: number;
    timeSpent: number;
    categoryScores: CategoryScore[];
    results: QuestionResult[];
    wrongQuestionIds: string[];
}

export interface SaveProgressResponseData {
    savedAt: string;  // ISO 8601 format
}

// ===== Shared Types =====

export interface ExamQuestion {
    questionId: string;
    questionNo: number;
    questionText: BilingualText;
    questionType: 'SINGLE' | 'MULTIPLE';
    options: QuestionOption[];
    category: string;
}

export interface QuestionOption {
    optionId: string;  // 'A', 'B', 'C', 'D', 'E'
    text: BilingualText;
}

export interface BilingualText {
    en: string;
    'zh-TW': string;
}

export interface ExamAnswer {
    questionId: string;
    selectedOptions: string[];  // ['A'] or ['B', 'C']
    isMarked: boolean;
}

export interface CategoryScore {
    category: string;
    categoryName: BilingualText;
    score: number;
    correct: number;
    total: number;
}

export interface QuestionResult {
    questionId: string;
    questionNo: number;
    qNum: number;
    question: string;
    options: { [key: string]: string };  // {"A": "text", "B": "text", ...}
    isCorrect: boolean;
    userAnswer: string[];
    correctAnswer: string[];
    explanation: BilingualText;
}

// ===== Exam Session State (Frontend Only) =====

export interface ExamSession {
    sessionId: string;
    mode: ExamMode;
    startedAt: Date;
    timeLimit: number | null;
    totalQuestions: number;
    currentQuestionIndex: number;
    questions: ExamQuestion[];
    answers: Map<string, ExamAnswer>;  // questionId -> answer
    markedQuestions: Set<string>;
}
