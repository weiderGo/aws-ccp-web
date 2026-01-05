import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, EventEmitter, NgZone, Output, ViewChild, inject } from '@angular/core';

declare global {
  interface Window {
    google: any;
  }
}

@Component({
  selector: 'app-google-signin-button',
  standalone: true,
  imports: [],
  template: `<div #googleButton></div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GoogleSigninButtonComponent implements AfterViewInit {
  // FIX: Explicitly type injected service to prevent potential type inference issues.
  private ngZone: NgZone = inject(NgZone);
  @ViewChild('googleButton') googleButton!: ElementRef<HTMLDivElement>;
  @Output() signInSuccess = new EventEmitter<string>();

  ngAfterViewInit(): void {
    if (typeof window.google !== 'undefined') {
      window.google.accounts.id.initialize({
        client_id: 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com', // NOTE: Replace with your actual Google Client ID
        callback: (response: any) => {
          this.ngZone.run(() => {
            this.signInSuccess.emit(response.credential);
          });
        },
      });
      window.google.accounts.id.renderButton(
        this.googleButton.nativeElement,
        { theme: 'outline', size: 'large', width: '350' }
      );
    }
  }
}
