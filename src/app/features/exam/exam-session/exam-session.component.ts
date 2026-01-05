import { Component, ChangeDetectionStrategy, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LanguageService } from '../../../core/services/language.service';
import { ExamService } from '../../../core/services/exam.service';
import { ExamQuestion, ExamAnswer } from '../../../core/models/exam.model';
import { interval, Subscription } from 'rxjs';

@Component({
    selector: 'app-exam-session',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './exam-session.component.html',
    styleUrl: './exam-session.component.css',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExamSessionComponent implements OnInit, OnDestroy {
    private router: Router = inject(Router);
    private examService: ExamService = inject(ExamService);
    languageService: LanguageService = inject(LanguageService);

    // Timer
    private timerSubscription: Subscription | null = null;
    private autoSaveSubscription: Subscription | null = null;
    timeRemaining = signal<number>(0);

    // UI State
    showNavigator = signal<boolean>(false);
    selectedOptions = signal<string[]>([]);
    isSubmitting = signal<boolean>(false);

    // Session data from ExamService
    session = this.examService.currentSession;

    // Computed values
    currentQuestion = computed<ExamQuestion | null>(() => {
        const s = this.session();
        if (!s) return null;
        return s.questions[s.currentQuestionIndex] || null;
    });

    currentQuestionIndex = computed(() => this.session()?.currentQuestionIndex ?? 0);
    totalQuestions = computed(() => this.session()?.totalQuestions ?? 0);

    progress = computed(() => {
        const total = this.totalQuestions();
        if (total === 0) return 0;
        return Math.round(((this.currentQuestionIndex() + 1) / total) * 100);
    });

    hasTimeLimit = computed(() => {
        const s = this.session();
        return s?.timeLimit !== null && s?.timeLimit !== undefined && s.timeLimit > 0;
    });

    formattedTime = computed(() => {
        const seconds = this.timeRemaining();
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    });

    isMarked = computed(() => {
        const q = this.currentQuestion();
        const s = this.session();
        if (!q || !s) return false;
        return s.markedQuestions.has(q.questionId);
    });

    ngOnInit(): void {
        // Check if session exists
        if (!this.session()) {
            this.router.navigate(['/exam']);
            return;
        }

        // Initialize timer for MOCK mode
        const s = this.session();
        if (s && s.timeLimit) {
            this.timeRemaining.set(s.timeLimit);
            this.startTimer();
        }

        // Start auto-save interval (every 60 seconds)
        this.autoSaveSubscription = interval(60000).subscribe(() => {
            this.autoSave();
        });

        // Load current question's answer if exists
        this.loadCurrentAnswer();
    }

    ngOnDestroy(): void {
        this.stopTimer();
        this.autoSaveSubscription?.unsubscribe();
    }

    // ===== Timer =====
    private startTimer(): void {
        this.timerSubscription = interval(1000).subscribe(() => {
            const current = this.timeRemaining();
            if (current > 0) {
                this.timeRemaining.set(current - 1);
            } else {
                // Time's up - auto submit
                this.submitExam();
            }
        });
    }

    private stopTimer(): void {
        this.timerSubscription?.unsubscribe();
        this.timerSubscription = null;
    }

    // ===== Navigation =====
    goToQuestion(index: number): void {
        this.saveCurrentAnswer();
        this.examService.goToQuestion(index);
        this.loadCurrentAnswer();
        this.showNavigator.set(false);
    }

    previousQuestion(): void {
        if (this.currentQuestionIndex() > 0) {
            this.goToQuestion(this.currentQuestionIndex() - 1);
        }
    }

    nextQuestion(): void {
        if (this.currentQuestionIndex() < this.totalQuestions() - 1) {
            this.goToQuestion(this.currentQuestionIndex() + 1);
        }
    }

    toggleNavigator(): void {
        this.showNavigator.update(v => !v);
    }

    // ===== Answer Selection =====
    selectOption(optionId: string): void {
        const q = this.currentQuestion();
        if (!q) return;

        let newSelection: string[];

        if (q.questionType === 'SINGLE') {
            newSelection = [optionId];
        } else {
            // MULTIPLE - toggle selection
            const current = this.selectedOptions();
            if (current.includes(optionId)) {
                newSelection = current.filter(id => id !== optionId);
            } else {
                newSelection = [...current, optionId];
            }
        }

        this.selectedOptions.set(newSelection);
    }

    isOptionSelected(optionId: string): boolean {
        return this.selectedOptions().includes(optionId);
    }

    private saveCurrentAnswer(): void {
        const q = this.currentQuestion();
        if (!q) return;

        const selected = this.selectedOptions();
        if (selected.length > 0) {
            this.examService.setAnswer(q.questionId, selected, this.isMarked());
        }
    }

    private loadCurrentAnswer(): void {
        const q = this.currentQuestion();
        const s = this.session();
        if (!q || !s) {
            this.selectedOptions.set([]);
            return;
        }

        const answer = s.answers.get(q.questionId);
        this.selectedOptions.set(answer?.selectedOptions || []);
    }

    // ===== Mark =====
    toggleMark(): void {
        const q = this.currentQuestion();
        if (!q) return;
        this.examService.toggleMark(q.questionId);
    }

    // ===== Submit =====
    submitExam(): void {
        this.saveCurrentAnswer();
        this.stopTimer();

        const s = this.session();
        if (!s) return;

        // Calculate time spent
        const timeSpent = s.timeLimit
            ? s.timeLimit - this.timeRemaining()
            : Math.floor((Date.now() - s.startedAt.getTime()) / 1000);

        this.isSubmitting.set(true);

        this.examService.submitExam(timeSpent).subscribe({
            next: (result) => {
                // Navigate to result page with data
                this.router.navigate(['/exam/result'], {
                    state: { result }
                });
            },
            error: (err) => {
                console.error('Submit failed:', err);
                this.isSubmitting.set(false);
                // TODO: Show error message
            }
        });
    }

    // ===== Auto Save =====
    private autoSave(): void {
        this.saveCurrentAnswer();
        this.examService.saveProgress(this.timeRemaining()).subscribe({
            error: (err) => console.warn('Auto-save failed:', err)
        });
    }

    // ===== UI Helpers =====
    getQuestionStatus(index: number): 'answered' | 'marked' | 'unanswered' {
        const s = this.session();
        if (!s) return 'unanswered';

        const question = s.questions[index];
        if (!question) return 'unanswered';

        if (s.markedQuestions.has(question.questionId)) return 'marked';
        if (s.answers.has(question.questionId)) return 'answered';
        return 'unanswered';
    }

    get currentLang() {
        return this.languageService.currentLang();
    }

    getQuestionText(): string {
        const q = this.currentQuestion();
        if (!q) return '';
        return this.currentLang === 'zh' ? q.questionText['zh-TW'] : q.questionText.en;
    }

    getOptionText(optionId: string): string {
        const q = this.currentQuestion();
        if (!q) return '';
        const option = q.options.find(o => o.optionId === optionId);
        if (!option) return '';
        return this.currentLang === 'zh' ? option.text['zh-TW'] : option.text.en;
    }

    // Localized labels
    getQuestionLabel(): string {
        const index = this.currentQuestionIndex() + 1;
        const total = this.totalQuestions();
        return this.currentLang === 'zh'
            ? `第 ${index} 題 / 共 ${total} 題`
            : `Question ${index} of ${total}`;
    }

    getMultipleChoiceHint(): string {
        return this.currentLang === 'zh' ? '(複選題)' : '(Select all that apply)';
    }

    getMarkLabel(): string {
        return this.currentLang === 'zh'
            ? (this.isMarked() ? '取消標記' : '標記複查')
            : (this.isMarked() ? 'Unmark' : 'Mark for Review');
    }

    getSubmitLabel(): string {
        return this.currentLang === 'zh' ? '交卷' : 'Submit';
    }

    getNavigatorTitle(): string {
        return this.currentLang === 'zh' ? '題目導覽' : 'Question Navigator';
    }
}
