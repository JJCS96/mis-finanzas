import { Component, input, output } from '@angular/core';
import type { Category, Movement, MovementType } from '../models';
import { CATEGORIES, INCOME_CATEGORIES, resolveCategoryIcon, resolveCategoryLabel } from '../utils/categories';
import { formatSigned } from '../utils/money';
import { Icon } from './icon';

// Fila de un movimiento (ícono, nombre, monto con signo y botón de borrar).
// Se usa como atributo en un <li>: <li app-movement-row [movement]="m" (delete)="...">
@Component({
  selector: 'li[app-movement-row]',
  imports: [Icon],
  host: { class: 'movement-item' },
  template: `
    <span class="movement-icon"><app-icon [name]="icon()" [size]="20" /></span>
    <span class="movement-label">
      {{ label() }}
      @if (movement().recurringId) {
        <span class="movement-recurring" title="Recurrente" aria-label="Recurrente"><app-icon name="repeat" [size]="13" /></span>
      }
    </span>
    <span class="movement-amount" [class]="isIncome() ? 'amt-pos' : 'amt-neg'">{{ signed(signedAmount()) }}</span>
    <button
      type="button"
      class="movement-delete"
      (click)="delete.emit({ id: movement().id, type: movement().type })"
      [attr.aria-label]="'Eliminar ' + (isIncome() ? 'ingreso' : 'gasto') + ' ' + label()"
      [attr.title]="'Eliminar ' + (isIncome() ? 'ingreso' : 'gasto') + ' ' + label()"
    >
      <app-icon name="trash" [size]="18" />
    </button>
  `,
})
export class MovementRow {
  readonly movement = input.required<Movement>();
  readonly customExpenseCategories = input<Category[]>([]);
  readonly customIncomeCategories = input<Category[]>([]);
  readonly delete = output<{ id: string; type: MovementType }>();

  protected readonly signed = formatSigned;

  protected isIncome(): boolean {
    return this.movement().type === 'income';
  }
  protected signedAmount(): number {
    const a = Number(this.movement().amount) || 0;
    return this.isIncome() ? a : -a;
  }
  protected icon(): string {
    const m = this.movement();
    return (
      (this.isIncome()
        ? resolveCategoryIcon(m.category, this.customIncomeCategories(), INCOME_CATEGORIES)
        : resolveCategoryIcon(m.category, this.customExpenseCategories(), CATEGORIES)) || 'otros'
    );
  }
  protected label(): string {
    const m = this.movement();
    return resolveCategoryLabel(m.category, this.isIncome() ? INCOME_CATEGORIES : CATEGORIES);
  }
}
