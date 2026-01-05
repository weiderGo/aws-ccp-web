import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LanguageService } from '../../../core/services/language.service';
import { SubmitExamResponseData, CategoryScore, QuestionResult } from '../../../core/models/exam.model';

@Component({
    selector: 'app-exam-result',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './exam-result.component.html',
    styleUrl: './exam-result.component.css',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExamResultComponent implements OnInit {
    private router: Router = inject(Router);
    languageService: LanguageService = inject(LanguageService);

    // Result data from navigation state
    result = signal<SubmitExamResponseData | null>(null);

    // UI State
    showDetailedResults = signal<boolean>(false);
    selectedQuestionIndex = signal<number | null>(null);

    ngOnInit(): void {
        // Get result from navigation state
        const navigation = this.router.getCurrentNavigation();
        const state = navigation?.extras?.state as { result: SubmitExamResponseData } | undefined;

        if (state?.result) {
            this.result.set(state.result);
        } else {
            // Try to get from history state
            const historyState = history.state as { result: SubmitExamResponseData } | undefined;
            if (historyState?.result) {
                this.result.set(historyState.result);
            } else {
                // No result - go back to exam config
                this.router.navigate(['/exam']);
            }
        }
    }

    get currentLang() {
        return this.languageService.currentLang();
    }

    // Score display
    getScoreClass(): string {
        const r = this.result();
        if (!r) return '';
        if (r.isPassed) return 'passed';
        return 'failed';
    }

    formatTime(seconds: number): string {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}m ${secs}s`;
    }

    // Category name
    getCategoryName(category: CategoryScore): string {
        return this.currentLang === 'zh'
            ? category.categoryName['zh-TW']
            : category.categoryName.en;
    }

    // Question result helpers
    getQuestionResultClass(qr: QuestionResult): string {
        return qr.isCorrect ? 'correct' : 'incorrect';
    }

    toggleDetailedResults(): void {
        this.showDetailedResults.update(v => !v);
        this.selectedQuestionIndex.set(null);
    }

    selectQuestion(index: number): void {
        this.selectedQuestionIndex.set(
            this.selectedQuestionIndex() === index ? null : index
        );
    }

    // Navigation
    retryExam(): void {
        this.router.navigate(['/exam']);
    }

    goToDashboard(): void {
        this.router.navigate(['/quiz']); // TODO: Change to /dashboard when available
    }

    // Localized labels
    getResultTitle(): string {
        return this.currentLang === 'zh' ? '測驗結果' : 'Exam Result';
    }

    getPassedLabel(): string {
        return this.currentLang === 'zh' ? '🎉 恭喜通過！' : '🎉 Congratulations! You Passed!';
    }

    getFailedLabel(): string {
        return this.currentLang === 'zh' ? '😔 未通過' : '😔 Not Passed';
    }

    getScoreLabel(): string {
        return this.currentLang === 'zh' ? '得分' : 'Score';
    }

    getPassingScoreLabel(): string {
        return this.currentLang === 'zh' ? '通過標準' : 'Passing Score';
    }

    getTimeSpentLabel(): string {
        return this.currentLang === 'zh' ? '作答時間' : 'Time Spent';
    }

    getCorrectLabel(): string {
        return this.currentLang === 'zh' ? '答對' : 'Correct';
    }

    getWrongLabel(): string {
        return this.currentLang === 'zh' ? '答錯' : 'Wrong';
    }

    getCategoryBreakdownLabel(): string {
        return this.currentLang === 'zh' ? '各類別得分' : 'Score by Category';
    }

    getReviewAnswersLabel(): string {
        return this.currentLang === 'zh'
            ? (this.showDetailedResults() ? '隱藏詳細結果' : '查看詳細結果')
            : (this.showDetailedResults() ? 'Hide Details' : 'Review Answers');
    }

    getRetryLabel(): string {
        return this.currentLang === 'zh' ? '再試一次' : 'Try Again';
    }

    getDashboardLabel(): string {
        return this.currentLang === 'zh' ? '返回首頁' : 'Back to Home';
    }

    getYourAnswerLabel(): string {
        return this.currentLang === 'zh' ? '你的答案' : 'Your Answer';
    }

    getCorrectAnswerLabel(): string {
        return this.currentLang === 'zh' ? '正確答案' : 'Correct Answer';
    }

    getExplanationLabel(): string {
        return this.currentLang === 'zh' ? '說明' : 'Explanation';
    }

    getQuestionLabel(index: number): string {
        return this.currentLang === 'zh' ? `第 ${index + 1} 題` : `Question ${index + 1}`;
    }

    getOptionKeys(options: { [key: string]: string }): string[] {
        return Object.keys(options).sort();
    }
}
