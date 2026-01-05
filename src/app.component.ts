import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { Language, LanguageService } from './app/core/services/language.service';
import { AuthService } from './app/core/services/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [RouterOutlet, RouterLink]
})
export class AppComponent {
  // FIX: Explicitly type injected services to resolve type inference issues.
  private languageService: LanguageService = inject(LanguageService);
  private authService: AuthService = inject(AuthService);
  private router: Router = inject(Router);

  t = this.languageService.strings;
  currentLang = this.languageService.currentLang;
  currentUser = this.authService.currentUser;
  isAuthenticated = this.authService.isAuthenticated;

  switchLanguage(lang: Language) {
    this.languageService.setLang(lang);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
