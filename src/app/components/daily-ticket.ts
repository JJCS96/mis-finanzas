import { Component, computed, inject, input, output } from '@angular/core';
import type { Category, Movement, MovementType } from '../models';
import { formatSigned } from '../utils/money';
import { TodayService } from '../services/today.service';
import { MovementRow } from './movement-row';

// Tarjeta de un día del historial: fecha, total del día y sus movimientos
@Component({
  selector: 'app-daily-ticket',
  imports: [MovementRow],
  template: `
    <section class="card day-card">
      <header class="card-head">
        <h2 class="card-title">{{ label() }}</h2>
        <strong class="movements-total" [class]="totalClass()">{{ signed(total()) }}</strong>
      </header>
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
    </section>
  `,
})
export class DailyTicket {
  readonly date = input.required<string>(); // YYYY-MM-DD
  readonly movements = input.required<Movement[]>();
  readonly customExpenseCategories = input<Category[]>([]);
  readonly customIncomeCategories = input<Category[]>([]);
  readonly delete = output<{ id: string; type: MovementType }>();

  private readonly today = inject(TodayService).today;
  protected readonly signed = formatSigned;

  // "Hoy · 16 dic" o "Lun · 8 dic"
  protected readonly label = computed(() => {
    const iso = this.date();
    const d = new Date(`${iso}T00:00:00`);
    const dm = d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', '');
    if (iso === this.today()) return `Hoy · ${dm}`;
    const wd = d.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', '');
    return `${wd.charAt(0).toUpperCase()}${wd.slice(1)} · ${dm}`;
  });

  protected readonly total = computed(() =>
    this.movements().reduce(
      (acc, m) => acc + (m.type === 'income' ? Number(m.amount) || 0 : -(Number(m.amount) || 0)),
      0,
    ),
  );
  protected readonly totalClass = computed(() => (this.total() > 0 ? 'amt-pos' : this.total() < 0 ? 'amt-neg' : ''));
}
