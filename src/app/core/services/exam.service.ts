import { Injectable, inject, signal, effect } from '@angular/core';
import { Observable, tap, map, catchError, throwError } from 'rxjs';
import { ApiService } from './api.service';
import {
    LoadQuestionsRequest,
    LoadQuestionsResponseData,
    SubmitExamRequest,
    SubmitExamResponseData,
    SaveProgressRequest,
    SaveProgressResponseData,
    ExamSession,
    ExamAnswer,
    ExamQuestion,
    SubmitAnswer
} from '../models/exam.model';

const SESSION_STORAGE_KEY = 'aws_ccp_exam_session';

/**
 * Serializable version of ExamSession for storage
 */
interface StorableExamSession {
    sessionId: string;
    mode: string;
    startedAt: string;  // ISO string
    timeLimit: number | null;
    totalQuestions: number;
    currentQuestionIndex: number;
    questions: ExamQuestion[];
    answers: { questionId: string; selectedOptions: string[]; isMarked: boolean }[];
    markedQuestions: string[];
}

/**
 * ExamService - Handles all exam-related API calls and state management
 * 
 * API Endpoints:
 * - POST /questions/load      (AWS-CCP-QUPOSTA001) - Load exam questions
 * - POST /exam/submit         (AWS-CCP-EXPOSTA001) - Submit exam answers
 * - POST /exam/save-progress  (AWS-CCP-EXPOSTA002) - Save progress (auto-save)
 */
@Injectable({
    providedIn: 'root'
})
export class ExamService {
    private apiService: ApiService = inject(ApiService);

    // Current exam session state
    currentSession = signal<ExamSession | null>(this.loadSessionFromStorage());
    isLoading = signal<boolean>(false);

    constructor() {
        // Auto-save session to storage whenever it changes
        effect(() => {
            const session = this.currentSession();
            this.saveSessionToStorage(session);
        });
    }

    /**
     * Load session from sessionStorage on service initialization
     */
    private loadSessionFromStorage(): ExamSession | null {
        if (typeof sessionStorage === 'undefined') return null;

        try {
            const stored = sessionStorage.getItem(SESSION_STORAGE_KEY);
            if (!stored) return null;

            const data: StorableExamSession = JSON.parse(stored);

            // Reconstruct ExamSession with Map and Set
            const session: ExamSession = {
                sessionId: data.sessionId,
                mode: data.mode as any,
                startedAt: new Date(data.startedAt),
                timeLimit: data.timeLimit,
                totalQuestions: data.totalQuestions,
                currentQuestionIndex: data.currentQuestionIndex,
                questions: data.questions,
                answers: new Map(data.answers.map(a => [a.questionId, a])),
                markedQuestions: new Set(data.markedQuestions)
            };

            return session;
        } catch (e) {
            console.warn('Failed to load exam session from storage:', e);
            sessionStorage.removeItem(SESSION_STORAGE_KEY);
            return null;
        }
    }

    /**
     * Save session to sessionStorage
     */
    private saveSessionToStorage(session: ExamSession | null): void {
        if (typeof sessionStorage === 'undefined') return;

        if (!session) {
            sessionStorage.removeItem(SESSION_STORAGE_KEY);
            return;
        }

        try {
            // Convert Map and Set to serializable arrays
            const storable: StorableExamSession = {
                sessionId: session.sessionId,
                mode: session.mode,
                startedAt: session.startedAt.toISOString(),
                timeLimit: session.timeLimit,
                totalQuestions: session.totalQuestions,
                currentQuestionIndex: session.currentQuestionIndex,
                questions: session.questions,
                answers: Array.from(session.answers.values()),
                markedQuestions: Array.from(session.markedQuestions)
            };

            sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(storable));
        } catch (e) {
            console.warn('Failed to save exam session to storage:', e);
        }
    }

    /**
     * Load questions for a new exam session
     * API: AWS-CCP-QUPOSTA001
     */
    loadQuestions(config: LoadQuestionsRequest): Observable<LoadQuestionsResponseData> {
        this.isLoading.set(true);

        return this.apiService.post<LoadQuestionsRequest, LoadQuestionsResponseData>(
            'questions/load',
            'AWS-CCP-QUPOSTA001',
            config
        ).pipe(
            tap(response => {
                if (response.RETCODE === '0000' && response.DATA) {
                    // ADAPTER: Transform backend data to frontend model
                    // Typescript thinks response.DATA.questions is ExamQuestion[], but it's actually backend format
                    const rawQuestions = response.DATA.questions as any[];
                    const adaptedQuestions = this.adaptBackendQuestions(rawQuestions);

                    // Initialize exam session
                    const session: ExamSession = {
                        sessionId: response.DATA.examSessionId,
                        mode: response.DATA.examMode,
                        startedAt: new Date(),
                        timeLimit: response.DATA.timeLimit,
                        totalQuestions: response.DATA.totalQuestions,
                        currentQuestionIndex: 0,
                        questions: adaptedQuestions,
                        answers: new Map(),
                        markedQuestions: new Set()
                    };
                    this.currentSession.set(session);
                }
                this.isLoading.set(false);
            }),
            map(response => {
                if (response.RETCODE !== '0000') {
                    throw new Error(response.RETMSG);
                }
                return response.DATA;
            }),
            catchError(err => {
                this.isLoading.set(false);
                return throwError(() => new Error(err.message || 'Failed to load questions'));
            })
        );
    }

    /**
     * ADAPTER: Convert backend question format to frontend model
     */
    private adaptBackendQuestions(backendQuestions: any[]): ExamQuestion[] {
        return backendQuestions.map(q => {
            // Convert options dict {"A": "text"} to array [{optionId: "A", text: {...}}]
            const options = Object.entries(q.options || {}).map(([key, value]) => ({
                optionId: key,
                text: {
                    en: value as string,
                    'zh-TW': value as string
                }
            })).sort((a, b) => a.optionId.localeCompare(b.optionId));

            return {
                questionId: q.questionId,
                questionNo: q.questionNo,
                questionText: {
                    en: q.question,
                    'zh-TW': q.question
                },
                // Default to SINGLE as backend doesn't provide type yet
                questionType: 'SINGLE',
                options: options,
                category: 'General'
            };
        });
    }

    /**
     * ADAPTER: Convert backend submit response to frontend model
     */
    private adaptSubmitResponse(backendData: any): SubmitExamResponseData {
        return {
            examRecordId: backendData.examRecordId,
            score: backendData.score,
            totalQuestions: backendData.totalQuestions,
            correctCount: backendData.correctCount,
            wrongCount: backendData.wrongCount,
            isPassed: backendData.isPassed,
            passingScore: backendData.passingScore,
            timeSpent: backendData.timeSpent,
            wrongQuestionIds: backendData.wrongQuestionIds || [],
            // Transform categoryScores: backend categoryName is string, frontend expects BilingualText
            categoryScores: (backendData.categoryScores || []).map((cat: any) => ({
                category: cat.category,
                categoryName: {
                    en: cat.categoryName || cat.category,
                    'zh-TW': cat.categoryName || cat.category
                },
                score: cat.score,
                correct: cat.correct,
                total: cat.total
            })),
            // Transform results: backend userAnswer/correctAnswer are strings, frontend expects arrays
            results: (backendData.results || []).map((r: any) => ({
                questionId: r.questionId,
                questionNo: r.questionNo,
                qNum: r.qNum,
                question: r.question,
                options: r.options || {},
                isCorrect: r.isCorrect,
                // Convert comma-separated string to array
                userAnswer: r.userAnswer ? r.userAnswer.split(',') : [],
                correctAnswer: r.correctAnswer ? r.correctAnswer.split(',') : [],
                // Convert explanation string to BilingualText
                explanation: {
                    en: r.explanation || 'No explanation available.',
                    'zh-TW': r.explanation || '暫無說明。'
                }
            }))
        };
    }

    /**
     * Submit completed exam
     * API: AWS-CCP-EXPOSTA001
     */
    submitExam(timeSpent: number): Observable<SubmitExamResponseData> {
        const session = this.currentSession();
        if (!session) {
            return throwError(() => new Error('No active exam session'));
        }

        // Transform frontend ExamAnswer format to backend SubmitAnswer format
        const submitAnswers: SubmitAnswer[] = Array.from(session.answers.values()).map(answer => ({
            questionId: answer.questionId,
            selectedAnswer: answer.selectedOptions.join(','),  // Convert array to comma-separated string
            isMarked: answer.isMarked
        }));

        const request: SubmitExamRequest = {
            examSessionId: session.sessionId,
            answers: submitAnswers,
            timeSpent: timeSpent
        };

        this.isLoading.set(true);

        return this.apiService.post<SubmitExamRequest, SubmitExamResponseData>(
            'exam/submit',
            'AWS-CCP-EXPOSTA001',
            request
        ).pipe(
            tap(() => {
                this.isLoading.set(false);
                // Clear session after submission
                this.currentSession.set(null);
            }),
            map(response => {
                if (response.RETCODE !== '0000') {
                    throw new Error(response.RETMSG);
                }
                // ADAPTER: Transform backend response to frontend model
                return this.adaptSubmitResponse(response.DATA as any);
            }),
            catchError(err => {
                this.isLoading.set(false);
                return throwError(() => new Error(err.message || 'Failed to submit exam'));
            })
        );
    }

    /**
     * Save current progress (auto-save feature)
     * API: AWS-CCP-EXPOSTA002
     */
    saveProgress(timeRemaining: number): Observable<SaveProgressResponseData> {
        const session = this.currentSession();
        if (!session) {
            return throwError(() => new Error('No active exam session'));
        }

        // Transform frontend ExamAnswer format to backend SubmitAnswer format
        const submitAnswers: SubmitAnswer[] = Array.from(session.answers.values()).map(answer => ({
            questionId: answer.questionId,
            selectedAnswer: answer.selectedOptions.join(','),
            isMarked: answer.isMarked
        }));

        const request: SaveProgressRequest = {
            examSessionId: session.sessionId,
            currentQuestionNo: session.currentQuestionIndex + 1,
            answers: submitAnswers,
            timeRemaining: timeRemaining
        };

        return this.apiService.post<SaveProgressRequest, SaveProgressResponseData>(
            'exam/save-progress',
            'AWS-CCP-EXPOSTA002',
            request
        ).pipe(
            map(response => {
                if (response.RETCODE !== '0000') {
                    throw new Error(response.RETMSG);
                }
                return response.DATA;
            }),
            catchError(err => {
                return throwError(() => new Error(err.message || 'Failed to save progress'));
            })
        );
    }

    // ===== Session State Management =====

    /**
     * Set answer for a question
     */
    setAnswer(questionId: string, selectedOptions: string[], isMarked: boolean = false): void {
        const session = this.currentSession();
        if (!session) return;

        const answer: ExamAnswer = {
            questionId,
            selectedOptions,
            isMarked
        };

        session.answers.set(questionId, answer);

        if (isMarked) {
            session.markedQuestions.add(questionId);
        } else {
            session.markedQuestions.delete(questionId);
        }

        // Trigger signal update
        this.currentSession.set({ ...session });
    }

    /**
     * Toggle mark status for a question
     */
    toggleMark(questionId: string): void {
        const session = this.currentSession();
        if (!session) return;

        if (session.markedQuestions.has(questionId)) {
            session.markedQuestions.delete(questionId);
        } else {
            session.markedQuestions.add(questionId);
        }

        // Update answer if exists
        const answer = session.answers.get(questionId);
        if (answer) {
            answer.isMarked = session.markedQuestions.has(questionId);
        }

        this.currentSession.set({ ...session });
    }

    /**
     * Navigate to a specific question
     */
    goToQuestion(index: number): void {
        const session = this.currentSession();
        if (!session) return;

        if (index >= 0 && index < session.totalQuestions) {
            session.currentQuestionIndex = index;
            this.currentSession.set({ ...session });
        }
    }

    /**
     * Get current question
     */
    getCurrentQuestion(): ExamQuestion | null {
        const session = this.currentSession();
        if (!session) return null;
        return session.questions[session.currentQuestionIndex] || null;
    }

    /**
     * Clear current session
     */
    clearSession(): void {
        this.currentSession.set(null);
    }
}
