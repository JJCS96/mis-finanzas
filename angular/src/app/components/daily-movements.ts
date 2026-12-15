import { Component, computed, input, output } from '@angular/core';
import type { Category, Movement, MovementType } from '../models';
import { CATEGORIES, INCOME_CATEGORIES, resolveCategoryIcon, resolveCategoryLabel } from '../utils/categories';
import { formatMoney } from '../utils/money';
import { Icon } from './icon';

@Component({
  selector: 'app-daily-movements',
  imports: [Icon],
  template: `
    <section class="movements">
      @if (movements().length > 0) {
        <ul class="movements-list">
          @for (m of movements(); track m.id) {
            <li class="movement-item">
              <span class="movement-icon" [class]="'movement-icon movement-icon-' + (m.type === 'income' ? 'in' : 'out')">
                <app-icon [name]="icon(m) || 'otros'" [size]="14" />
              </span>
              <span class="movement-label">{{ label(m) }}</span>
              <span class="movement-amount" [class]="'movement-amount movement-amount-' + (m.type === 'income' ? 'in' : 'out')">
                {{ m.type === 'income' ? '+' : '-' }} {{ money(+m.amount || 0) }}
              </span>
              <button
                class="movement-delete"
                (click)="delete.emit({ id: m.id, type: m.type })"
                [attr.aria-label]="'Eliminar ' + (m.type === 'income' ? 'ingreso' : 'gasto') + ' ' + label(m)"
                [attr.title]="'Eliminar ' + (m.type === 'income' ? 'ingreso' : 'gasto') + ' ' + label(m)"
              >
                <app-icon name="trash" [size]="14" />
              </button>
            </li>
          }
        </ul>
      } @else {
        <p class="ticket-empty">No hay movimientos registrados hoy.</p>
      }

      <div class="movements-total">
        <span>NETO DEL DÍA</span>
        <strong>{{ money(total()) }}</strong>
      </div>
    </section>
  `,
})
export class DailyMovements {
  readonly movements = input<Movement[]>([]);
  readonly customExpenseCategories = input<Category[]>([]);
  readonly customIncomeCategories = input<Category[]>([]);
  readonly delete = output<{ id: string; type: MovementType }>();

  protected readonly money = formatMoney;

  protected readonly total = computed(() =>
    this.movements().reduce(
      (acc, m) => acc + (m.type === 'income' ? Number(m.amount) || 0 : -(Number(m.amount) || 0)),
      0,
    ),
  );

  protected icon(m: Movement): string | null {
    return m.type === 'income'
      ? resolveCategoryIcon(m.category, this.customIncomeCategories(), INCOME_CATEGORIES)
      : resolveCategoryIcon(m.category, this.customExpenseCategories(), CATEGORIES);
  }

  protected label(m: Movement): string {
    return resolveCategoryLabel(m.category, m.type === 'income' ? INCOME_CATEGORIES : CATEGORIES);
  }
}
