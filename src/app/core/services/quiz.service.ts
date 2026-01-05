import { Injectable, inject, computed } from '@angular/core';
import { Question } from '../models/question.model';
import { LanguageService } from './language.service';

@Injectable({
  providedIn: 'root',
})
export class QuizService {
  // FIX: Explicitly type injected service to prevent potential type inference issues.
  private languageService: LanguageService = inject(LanguageService);

  private questions = computed<Question[]>(() => {
    return this.languageService.strings().questions;
  });

  getQuestions() {
    return this.shuffleArray([...this.questions()]);
  }

  private shuffleArray(array: any[]) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }
}
