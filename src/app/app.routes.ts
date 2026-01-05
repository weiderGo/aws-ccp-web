import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { QuizComponent } from './quiz/quiz.component';
import { ExamConfigComponent } from './features/exam/exam-config/exam-config.component';
import { ExamSessionComponent } from './features/exam/exam-session/exam-session.component';
import { ExamResultComponent } from './features/exam/exam-result/exam-result.component';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  // Auth routes (guest only)
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [guestGuard] },

  // Exam routes (authenticated only)
  { path: 'exam', component: ExamConfigComponent, canActivate: [authGuard] },
  { path: 'exam/session', component: ExamSessionComponent, canActivate: [authGuard] },
  { path: 'exam/result', component: ExamResultComponent, canActivate: [authGuard] },

  // Legacy quiz (for backward compatibility)
  { path: 'quiz', component: QuizComponent, canActivate: [authGuard] },

  // Default redirect
  { path: '', redirectTo: '/exam', pathMatch: 'full' },
  { path: '**', redirectTo: '/exam' }
];

