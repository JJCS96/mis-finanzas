import { Component, input } from '@angular/core';
import { Icon } from './icon';

@Component({
  selector: 'app-loading-overlay',
  imports: [Icon],
  template: `
    <div class="loading-overlay" role="status" aria-live="polite">
      <div class="loading-card">
        <div class="loading-icon"><app-icon name="receipt" [size]="36" /></div>
        <p class="loading-text">{{ message() }}</p>
      </div>
    </div>
  `,
})
export class LoadingOverlay {
  readonly message = input('Guardando…');
}
