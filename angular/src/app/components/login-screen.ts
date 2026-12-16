import { Component, inject, signal } from '@angular/core';
import { FirebaseService } from '../services/firebase.service';
import { Icon } from './icon';

@Component({
  selector: 'app-login-screen',
  imports: [Icon],
  template: `
    <div class="login-wrap">
      <div class="login-card">
        <span class="login-brand-icon"><app-icon name="receipt" [size]="36" /></span>
        <h1>Mis finanzas</h1>
        <p class="login-tagline">Tus finanzas del día a día, claras y a mano. También desde WhatsApp.</p>

        <button type="button" class="btn btn-confirm btn-google" (click)="login()" [disabled]="loading()">
          <span class="btn-google-mark"><app-icon name="google" [size]="18" /></span>
          {{ loading() ? 'Abriendo sesión…' : 'Iniciar sesión con Google' }}
        </button>

        @if (error()) {
          <p class="login-error" role="alert">{{ error() }}</p>
        }

        <p class="login-note">
          Tus datos se guardan en tu cuenta y se sincronizan en todos tus dispositivos.
        </p>
      </div>
    </div>
  `,
})
export class LoginScreen {
  private readonly firebase = inject(FirebaseService);
  // signal = useState
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  async login(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      await this.firebase.signInWithGoogle();
    } catch (err) {
      console.error(err);
      this.error.set('No se pudo iniciar sesión. Intenta de nuevo.');
      this.loading.set(false);
    }
  }
}
