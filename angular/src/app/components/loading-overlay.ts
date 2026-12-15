import { Component, input } from '@angular/core';
import { Icon } from './icon';

@Component({
  selector: 'app-loading-overlay',
  imports: [Icon],
  template: `
    <div class="loading-overlay" role="status" aria-live="polite">
      <div class="loading-ticket">
        <div class="loading-edge" aria-hidden="true"></div>
        <div class="loading-icon"><app-icon name="receipt" [size]="40" /></div>
        <p class="loading-text">
          {{ message() }}
          <span class="loading-cursor" aria-hidden="true"></span>
        </p>
      </div>
    </div>
  `,
})
export class LoadingOverlay {
  readonly message = input('GUARDANDO GASTO');
}
