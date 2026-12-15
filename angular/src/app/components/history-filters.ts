import { Component, computed, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { Category, FixedCategory } from '../models';
import { CATEGORIES } from '../utils/categories';
import { Icon } from './icon';

export interface Filters {
  search: string;
  type: '' | 'expense' | 'income' | 'all';
  category: string;
  dateFrom: string;
  dateTo: string;
  amountMin: string;
  amountMax: string;
}

export const EMPTY_FILTERS: Filters = {
  search: '', type: '', category: '', dateFrom: '', dateTo: '', amountMin: '', amountMax: '',
};

@Component({
  selector: 'app-history-filters',
  imports: [FormsModule, Icon],
  template: `
    <div class="history-filters">
      <div class="history-filters-head">
        <span class="history-filters-title">
          <app-icon name="filter" [size]="13" />
          FILTRAR
        </span>
        <div class="history-filters-actions">
          @if (hasFilters()) {
            <button type="button" class="history-filters-clear" (click)="clear.emit()">LIMPIAR</button>
          }
          <button type="button" class="history-filters-close" (click)="close.emit()" aria-label="Cerrar filtros">✕</button>
        </div>
      </div>

      <div class="history-filters-grid">
        <label class="hf-field hf-field-full">
          <span class="hf-label">BUSCAR</span>
          <input type="text" placeholder="Nombre de categoría…" [ngModel]="filters().search" (ngModelChange)="set('search', $event)" />
        </label>

        <label class="hf-field">
          <span class="hf-label">TIPO</span>
          <select [ngModel]="filters().type" (ngModelChange)="set('type', $event)">
            <option value="">Todos</option>
            <option value="expense">Gastos</option>
            <option value="income">Ingresos</option>
          </select>
        </label>

        <label class="hf-field hf-field-full">
          <span class="hf-label">CATEGORÍA</span>
          <select [ngModel]="filters().category" (ngModelChange)="set('category', $event)">
            <option value="">Todas</option>
            @for (c of fixedCategories(); track 'fx-' + c.id) {
              <option [value]="c.id">{{ c.label }}</option>
            }
            @for (c of customCategories(); track 'cu-' + c.id) {
              <option [value]="c.name">{{ c.name }}</option>
            }
            @for (c of incomeFixed(); track 'ifx-' + c.id) {
              <option [value]="c.id">{{ c.label }}</option>
            }
            @for (c of incomeCustom(); track 'icu-' + c.id) {
              <option [value]="c.name">{{ c.name }}</option>
            }
          </select>
        </label>

        <label class="hf-field">
          <span class="hf-label">DESDE</span>
          <input type="date" [ngModel]="filters().dateFrom" (ngModelChange)="set('dateFrom', $event)" />
        </label>
        <label class="hf-field">
          <span class="hf-label">HASTA</span>
          <input type="date" [ngModel]="filters().dateTo" (ngModelChange)="set('dateTo', $event)" />
        </label>

        <label class="hf-field">
          <span class="hf-label">MONTO MÍN</span>
          <input type="number" inputmode="decimal" min="0" step="0.01" placeholder="0.00"
            [ngModel]="filters().amountMin" (ngModelChange)="set('amountMin', $event)" />
        </label>
        <label class="hf-field">
          <span class="hf-label">MONTO MÁX</span>
          <input type="number" inputmode="decimal" min="0" step="0.01" placeholder="0.00"
            [ngModel]="filters().amountMax" (ngModelChange)="set('amountMax', $event)" />
        </label>
      </div>
    </div>
  `,
})
export class HistoryFilters {
  readonly filters = input.required<Filters>();
  readonly customCategories = input<Category[]>([]);
  readonly fixedCategories = input<FixedCategory[]>(CATEGORIES);
  readonly incomeCustom = input<Category[]>([]);
  readonly incomeFixed = input<FixedCategory[]>([]);
  // Los filtros viven en el padre (App); aquí solo se emite el objeto nuevo (onChange en React)
  readonly filtersChange = output<Filters>();
  readonly clear = output<void>();
  readonly close = output<void>();

  protected readonly hasFilters = computed(() => Object.values(this.filters()).some((v) => v !== ''));

  protected set(key: keyof Filters, value: unknown): void {
    // Un input type=number da number | null; se guarda como texto igual que en React
    const text = value == null ? '' : String(value);
    this.filtersChange.emit({ ...this.filters(), [key]: text });
  }
}
