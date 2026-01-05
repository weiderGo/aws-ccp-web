import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LanguageService } from '../../core/services/language.service';
import { AuthService } from '../../core/services/auth.service';
import { GoogleSigninButtonComponent } from '../components/google-signin-button/google-signin-button.component';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, GoogleSigninButtonComponent],
  templateUrl: './login.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  // FIX: Explicitly type injected services to resolve type inference issues.
  private fb: FormBuilder = inject(FormBuilder);
  private authService: AuthService = inject(AuthService);
  private router: Router = inject(Router);
  languageService: LanguageService = inject(LanguageService);
  t = this.languageService.strings;

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
    rememberMe: [false],
  });

  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  get email() { return this.loginForm.get('email'); }
  get password() { return this.loginForm.get('password'); }

  onSubmit() {
    if (this.loginForm.invalid) {
      return;
    }
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.authService.login(this.loginForm.value)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: () => this.router.navigate(['/exam']),
        error: (err) => this.errorMessage.set(err.message || this.t().auth.error.loginFailed)
      });
  }

  handleGoogleSignIn(idToken: string) {
    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.authService.loginWithGoogle(idToken)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: () => this.router.navigate(['/exam']),
        error: (err) => this.errorMessage.set(err.message || this.t().auth.error.googleAuthFailed)
      });
  }
}
