import { Component, input } from '@angular/core';

@Component({
  selector: 'app-toast',
  template: `
    <div [class]="'toast toast-' + type()" role="status">
      <span class="toast-mark" aria-hidden="true">{{ type() === 'success' ? '✓' : '✗' }}</span>
      <span class="toast-msg">{{ message() }}</span>
    </div>
  `,
})
export class Toast {
  readonly type = input<'success' | 'error'>('success');
  readonly message = input.required<string>();
}
