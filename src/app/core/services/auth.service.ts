import { Injectable, computed, inject, signal } from '@angular/core';
// FIX: Import 'map' operator from 'rxjs'
import { Observable, tap, catchError, of, throwError, map } from 'rxjs';
import { ApiService } from './api.service';
import { LoginResponseData, GoogleLoginResponseData, RegisterResponseData, User } from '../models/auth.model';

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // FIX: Explicitly type injected service to prevent potential type inference issues.
  private apiService: ApiService = inject(ApiService);

  currentUser = signal<User | null>(this.getUserFromStorage());
  isAuthenticated = computed(() => !!this.currentUser());
  
  private token = signal<string | null>(this.getTokenFromStorage());

  constructor() {
    // If the page reloads, we check if we have a user in storage and set it.
    const user = this.getUserFromStorage();
    if (user) {
      this.currentUser.set(user);
    }
  }

  private getTokenFromStorage(): string | null {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
  }

  private getUserFromStorage(): User | null {
    if (typeof localStorage === 'undefined') return null;
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  }

  private saveSession(data: LoginResponseData): void {
    this.token.set(data.accessToken);
    this.currentUser.set(data.user);
    localStorage.setItem(TOKEN_KEY, data.accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  }
  
  getToken(): string | null {
    return this.token();
  }

  login(credentials: any): Observable<LoginResponseData> {
    return this.apiService.post<any, LoginResponseData>('auth/login', 'AWS-CCP-AUTH-LOGIN-001', credentials)
      .pipe(
        tap(response => {
          if (response.RETCODE === '0000') {
            this.saveSession(response.DATA);
          } else {
            throw new Error(response.RETMSG);
          }
        }),
        map(response => response.DATA),
        catchError(err => throwError(() => new Error(err.message || 'Login failed')))
      );
  }
  
  loginWithGoogle(idToken: string): Observable<GoogleLoginResponseData> {
    return this.apiService.post<{ idToken: string }, GoogleLoginResponseData>('auth/google', 'AWS-CCP-AUTH-GOOGLE-001', { idToken })
      .pipe(
        tap(response => {
           if (response.RETCODE === '0000') {
            this.saveSession(response.DATA);
          } else {
            throw new Error(response.RETMSG);
          }
        }),
        map(response => response.DATA),
        catchError(err => throwError(() => new Error(err.message || 'Google authentication failed')))
      );
  }

  register(details: any): Observable<RegisterResponseData> {
     return this.apiService.post<any, RegisterResponseData>('auth/register', 'AWS-CCP-AUTH-REGISTER-001', details)
      .pipe(
        tap(response => {
          if (response.RETCODE !== '0000') {
             throw new Error(response.RETMSG);
          }
        }),
        map(response => response.DATA),
        catchError(err => throwError(() => new Error(err.message || 'Registration failed')))
      );
  }

  logout(): void {
    this.currentUser.set(null);
    this.token.set(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
}
