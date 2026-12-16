import { Component, computed, input, output } from '@angular/core';
import type { Category, Movement, MovementType } from '../models';
import { CATEGORIES, INCOME_CATEGORIES, resolveCategoryIcon, resolveCategoryLabel } from '../utils/categories';
import { formatSigned } from '../utils/money';
import { Icon } from './icon';

@Component({
  selector: 'app-daily-movements',
  imports: [Icon],
  template: `
    <section class="card movements">
      <header class="card-head">
        <h2 class="card-title">Hoy · {{ dayLabel }}</h2>
        <strong class="movements-total" [class]="totalClass()">{{ signed(total()) }}</strong>
      </header>

      @if (movements().length > 0) {
        <ul class="movements-list">
          @for (m of movements(); track m.id) {
            <li class="movement-item">
              <span class="movement-icon"><app-icon [name]="icon(m) || 'otros'" [size]="20" /></span>
              <span class="movement-label">{{ label(m) }}</span>
              <span class="movement-amount" [class]="m.type === 'income' ? 'amt-pos' : 'amt-neg'">
                {{ signed(m.type === 'income' ? +m.amount || 0 : -(+m.amount || 0)) }}
              </span>
              <button
                type="button"
                class="movement-delete"
                (click)="delete.emit({ id: m.id, type: m.type })"
                [attr.aria-label]="'Eliminar ' + (m.type === 'income' ? 'ingreso' : 'gasto') + ' ' + label(m)"
                [attr.title]="'Eliminar ' + (m.type === 'income' ? 'ingreso' : 'gasto') + ' ' + label(m)"
              >
                <app-icon name="trash" [size]="18" />
              </button>
            </li>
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

  protected icon(m: Movement): string | null {
    return m.type === 'income'
      ? resolveCategoryIcon(m.category, this.customIncomeCategories(), INCOME_CATEGORIES)
      : resolveCategoryIcon(m.category, this.customExpenseCategories(), CATEGORIES);
  }

  protected label(m: Movement): string {
    return resolveCategoryLabel(m.category, m.type === 'income' ? INCOME_CATEGORIES : CATEGORIES);
  }
}
