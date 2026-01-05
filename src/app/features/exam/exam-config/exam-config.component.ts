import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LanguageService } from '../../../core/services/language.service';
import { ExamService } from '../../../core/services/exam.service';
import { ExamMode, LoadQuestionsRequest } from '../../../core/models/exam.model';
import { finalize } from 'rxjs';

interface ExamModeOption {
    mode: ExamMode;
    labelEn: string;
    labelZh: string;
    descriptionEn: string;
    descriptionZh: string;
    icon: string;
}

interface QuestionCountOption {
    count: number;
    timeLimit: number | null;
    labelEn: string;
    labelZh: string;
}

@Component({
    selector: 'app-exam-config',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './exam-config.component.html',
    styleUrl: './exam-config.component.css',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExamConfigComponent {
    private router: Router = inject(Router);
    private examService: ExamService = inject(ExamService);
    languageService: LanguageService = inject(LanguageService);

    // Exam mode options
    examModes: ExamModeOption[] = [
        {
            mode: 'MOCK',
            labelEn: 'Mock Exam',
            labelZh: '模擬考試',
            descriptionEn: '65 questions, 90 minutes - Simulates real exam',
            descriptionZh: '65 題，90 分鐘 - 模擬正式考試',
            icon: '📝'
        },
        {
            mode: 'PRACTICE',
            labelEn: 'Practice Mode',
            labelZh: '練習模式',
            descriptionEn: 'No time limit - Learn at your own pace',
            descriptionZh: '不計時 - 按自己的節奏學習',
            icon: '📚'
        },
        {
            mode: 'WRONG_REVIEW',
            labelEn: 'Wrong Answer Review',
            labelZh: '錯題複習',
            descriptionEn: 'Practice your wrong answers',
            descriptionZh: '複習做錯的題目',
            icon: '🔄'
        }
    ];

    // Question count options for practice mode
    questionCounts: QuestionCountOption[] = [
        { count: 10, timeLimit: null, labelEn: '10 Questions', labelZh: '10 題' },
        { count: 20, timeLimit: null, labelEn: '20 Questions', labelZh: '20 題' },
        { count: 30, timeLimit: null, labelEn: '30 Questions', labelZh: '30 題' }
    ];

    // State
    selectedMode = signal<ExamMode>('PRACTICE');
    selectedQuestionCount = signal<number>(10);
    isLoading = signal<boolean>(false);
    errorMessage = signal<string | null>(null);

    // Computed
    get currentLang() {
        return this.languageService.currentLang();
    }

    get showQuestionCountSelector(): boolean {
        return this.selectedMode() === 'PRACTICE';
    }

    selectMode(mode: ExamMode): void {
        this.selectedMode.set(mode);
        this.errorMessage.set(null);
    }

    selectQuestionCount(count: number): void {
        this.selectedQuestionCount.set(count);
    }

    startExam(): void {
        const mode = this.selectedMode();

        let questionCount: number;
        if (mode === 'MOCK') {
            questionCount = 65;
        } else if (mode === 'PRACTICE') {
            questionCount = this.selectedQuestionCount();
        } else {
            // WRONG_REVIEW - will be determined by backend
            questionCount = 0;
        }

        const config: LoadQuestionsRequest = {
            examMode: mode,
            questionCount: questionCount,
            language: this.currentLang === 'zh' ? 'zh-TW' : 'en',
            categories: null
        };

        this.isLoading.set(true);
        this.errorMessage.set(null);

        this.examService.loadQuestions(config)
            .pipe(finalize(() => this.isLoading.set(false)))
            .subscribe({
                next: () => {
                    this.router.navigate(['/exam/session']);
                },
                error: (err) => {
                    this.errorMessage.set(err.message || 'Failed to load questions');
                }
            });
    }

    getModeLabel(modeOption: ExamModeOption): string {
        return this.currentLang === 'zh' ? modeOption.labelZh : modeOption.labelEn;
    }

    getModeDescription(modeOption: ExamModeOption): string {
        return this.currentLang === 'zh' ? modeOption.descriptionZh : modeOption.descriptionEn;
    }

    getCountLabel(countOption: QuestionCountOption): string {
        return this.currentLang === 'zh' ? countOption.labelZh : countOption.labelEn;
    }

    getStartButtonLabel(): string {
        return this.currentLang === 'zh' ? '開始測驗' : 'Start Exam';
    }

    getLoadingLabel(): string {
        return this.currentLang === 'zh' ? '載入中...' : 'Loading...';
    }

    getTitleLabel(): string {
        return this.currentLang === 'zh' ? '選擇考試模式' : 'Select Exam Mode';
    }

    getQuestionCountTitle(): string {
        return this.currentLang === 'zh' ? '選擇題目數量' : 'Select Question Count';
    }
}
