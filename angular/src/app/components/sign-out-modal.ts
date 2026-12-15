import { Component, output } from '@angular/core';

@Component({
  selector: 'app-sign-out-modal',
  template: `
    <div class="modal-overlay" (click)="close.emit()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-head"><span class="modal-title">CERRAR SESIÓN</span></div>
        <p class="modal-confirm-text">¿Seguro que quieres cerrar sesión?</p>
        <div class="modal-actions">
          <button class="btn btn-cancel" (click)="close.emit()">Cancelar</button>
          <button class="btn btn-danger" (click)="confirm.emit()">Cerrar sesión</button>
        </div>
      </div>
    </div>
  `,
})
export class SignOutModal {
  readonly close = output<void>();
  readonly confirm = output<void>();
}
