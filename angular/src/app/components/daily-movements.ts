import { Component, computed, input, output } from '@angular/core';
import type { Category, Movement, MovementType } from '../models';
import { formatSigned } from '../utils/money';
import { MovementRow } from './movement-row';

@Component({
  selector: 'app-daily-movements',
  imports: [MovementRow],
  template: `
    <section class="card movements">
      <header class="card-head">
        <h2 class="card-title">Hoy · {{ dayLabel }}</h2>
        <strong class="movements-total" [class]="totalClass()">{{ signed(total()) }}</strong>
      </header>

      @if (movements().length > 0) {
        <ul class="movements-list">
          @for (m of movements(); track m.id) {
            <li
              app-movement-row
              [movement]="m"
              [customExpenseCategories]="customExpenseCategories()"
              [customIncomeCategories]="customIncomeCategories()"
              (delete)="delete.emit($event)"
            ></li>
          }
        </ul>
      } @else {
        <p class="card-empty">Todavía no hay movimientos hoy. Toca el botón + para registrar el primero.</p>
      }
    </section>
  `,
})
export class DailyMovements {
  readonly movements = input<Movement[]>([]);
  readonly customExpenseCategories = input<Category[]>([]);
  readonly customIncomeCategories = input<Category[]>([]);
  readonly delete = output<{ id: string; type: MovementType }>();

  protected readonly signed = formatSigned;
  // Ej.: "16 dic"
  protected readonly dayLabel = new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', '');

  protected readonly total = computed(() =>
    this.movements().reduce(
      (acc, m) => acc + (m.type === 'income' ? Number(m.amount) || 0 : -(Number(m.amount) || 0)),
      0,
    ),
  );
  protected readonly totalClass = computed(() => (this.total() > 0 ? 'amt-pos' : this.total() < 0 ? 'amt-neg' : ''));
}
