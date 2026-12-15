import { Component, computed, input, output } from '@angular/core';
import type { Category, FixedCategory, Movement, MovementType } from '../models';
import { CATEGORIES, INCOME_CATEGORIES, resolveCategoryIcon, resolveCategoryLabel } from '../utils/categories';
import { formatMoney } from '../utils/money';
import { Icon } from './icon';

// Fila del ticket (ExpenseRow en React). Se usa como atributo en un <li> para no
// añadir un elemento extra que rompa los estilos: <li app-expense-row ...>
@Component({
  selector: 'li[app-expense-row]',
  imports: [Icon],
  host: { class: 'expense-row' },
  template: `
    <span class="row-cat-icon"><app-icon [name]="icon()" [size]="15" /></span>
    <span class="row-cat">{{ label() }}</span>
    @if (expense().recurringId) {
      <span class="row-recurring" title="Recurrente"><app-icon name="repeat" [size]="13" /></span>
    }
    <span class="row-leader" aria-hidden="true"></span>
    <span [class]="'row-amount row-amount-' + tone()">{{ sign() }} {{ money(+expense().amount || 0) }}</span>
    <button
      class="row-delete"
      (click)="delete.emit({ id: expense().id, type: expense().type })"
      [attr.aria-label]="'Eliminar ' + tone() + ' ' + label()"
    >
      <app-icon name="trash" [size]="16" />
    </button>
  `,
})
export class ExpenseRow {
  readonly expense = input.required<Movement>();
  readonly customCategories = input<Category[]>([]);
  readonly fixedCategories = input<FixedCategory[]>(CATEGORIES);
  readonly incomeCustomCategories = input<Category[]>([]);
  readonly delete = output<{ id: string; type: MovementType }>();

  protected readonly money = formatMoney;
  // Cada fila usa las categorías de su tipo: los ingresos no se resuelven con las de gastos
  private readonly fixed = computed(() => (this.expense().type === 'income' ? INCOME_CATEGORIES : this.fixedCategories()));
  private readonly custom = computed(() =>
    this.expense().type === 'income' ? this.incomeCustomCategories() : this.customCategories(),
  );
  protected readonly icon = computed(
    () => resolveCategoryIcon(this.expense().category, this.custom(), this.fixed()) || 'otros',
  );
  protected readonly label = computed(() => resolveCategoryLabel(this.expense().category, this.fixed()));
  protected readonly tone = computed(() => (this.expense().type === 'income' ? 'ingreso' : 'gasto'));
  protected readonly sign = computed(() => (this.expense().type === 'income' ? '+' : '-'));
}

@Component({
  selector: 'app-daily-ticket',
  imports: [ExpenseRow],
  template: `
    <section class="ticket">
      <div class="ticket-edge" aria-hidden="true"></div>
      <header class="ticket-head">
        <span class="ticket-label">TICKET</span>
        <span class="ticket-date">{{ date() }}</span>
      </header>
      <div class="ticket-rule"></div>

      @if (expenses().length === 0) {
        <p class="ticket-empty">{{ emptyText() }}</p>
      } @else {
        <ul class="ticket-list">
          @for (e of expenses(); track e.id) {
            <li
              app-expense-row
              [expense]="e"
              [customCategories]="customCategories()"
              [fixedCategories]="fixedCategories()"
              [incomeCustomCategories]="incomeCustomCategories()"
              (delete)="delete.emit($event)"
            ></li>
          }
        </ul>
      }

      <div class="ticket-total">
        <span>TOTAL</span>
        <span [class]="'ticket-total-amount ticket-total-' + ticketTone()">{{ money(total()) }}</span>
      </div>
    </section>
  `,
})
export class DailyTicket {
  readonly date = input.required<string>();
  readonly expenses = input.required<Movement[]>();
  readonly customCategories = input<Category[]>([]);
  readonly fixedCategories = input<FixedCategory[]>(CATEGORIES);
  readonly incomeCustomCategories = input<Category[]>([]);
  readonly emptyText = input('Sin gastos registrados hoy.');
  readonly tone = input<'gasto' | 'ingreso'>('gasto');
  readonly delete = output<{ id: string; type: MovementType }>();

  protected readonly money = formatMoney;
  protected readonly total = computed(() =>
    this.expenses().reduce(
      (acc, e) => acc + (e.type === 'income' ? Number(e.amount) || 0 : -(Number(e.amount) || 0)),
      0,
    ),
  );
  protected readonly ticketTone = computed(() => {
    const t = this.total();
    return t > 0 ? 'ingreso' : t < 0 ? 'gasto' : this.tone();
  });
}
