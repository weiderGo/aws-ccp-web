import { Component, ChangeDetectionStrategy, signal, computed, inject, effect } from '@angular/core';
import { Question } from '../core/models/question.model';
import { QuizService } from '../core/services/quiz.service';
import { LanguageService } from '../core/services/language.service';

type QuizState = 'welcome' | 'quiz' | 'results';

@Component({
  selector: 'app-quiz',
  standalone: true,
  imports: [],
  templateUrl: './quiz.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuizComponent {
  // FIX: Explicitly type injected services to prevent potential type inference issues.
  private quizService: QuizService = inject(QuizService);
  private languageService: LanguageService = inject(LanguageService);

  t = this.languageService.strings;

  quizState = signal<QuizState>('welcome');
  questions = signal<Question[]>([]);
  userAnswers = signal<{ [key: number]: number }>({});
  currentQuestionIndex = signal(0);

  currentQuestion = computed(() => this.questions()[this.currentQuestionIndex()]);
  progress = computed(() => this.questions().length > 0 ? ((this.currentQuestionIndex() + 1) / this.questions().length) * 100 : 0);

  score = signal(0);
  isReviewing = signal(false);

  constructor() {
    // FIX: Use an effect to react to language changes. Signals do not have a .subscribe() method.
    // This effect will run on component initialization and whenever the language signal changes,
    // resetting the quiz to the welcome screen.
    effect(() => {
      this.languageService.currentLang(); // Depend on the language signal
      this.restartQuiz();
    });
  }

  startQuiz() {
    this.questions.set(this.quizService.getQuestions());
    this.quizState.set('quiz');
    this.currentQuestionIndex.set(0);
    this.userAnswers.set({});
    this.score.set(0);
    this.isReviewing.set(false);
  }

  selectAnswer(questionId: number, optionIndex: number) {
    this.userAnswers.update(answers => ({
      ...answers,
      [questionId]: optionIndex
    }));
  }

  nextQuestion() {
    if (this.currentQuestionIndex() < this.questions().length - 1) {
      this.currentQuestionIndex.update(i => i + 1);
    }
  }

  previousQuestion() {
    if (this.currentQuestionIndex() > 0) {
      this.currentQuestionIndex.update(i => i - 1);
    }
  }

  submitQuiz() {
    let correctAnswers = 0;
    const answers = this.userAnswers();
    this.questions().forEach(q => {
      if (answers[q.id] === q.correctAnswerIndex) {
        correctAnswers++;
      }
    });
    this.score.set(this.questions().length > 0 ? (correctAnswers / this.questions().length) * 100 : 0);
    this.quizState.set('results');
  }

  restartQuiz() {
    this.quizState.set('welcome');
  }

  toggleReview() {
    this.isReviewing.update(v => !v);
  }

  isAnswerSelected(questionId: number, optionIndex: number): boolean {
    const answers = this.userAnswers();
    return answers[questionId] === optionIndex;
  }
}
