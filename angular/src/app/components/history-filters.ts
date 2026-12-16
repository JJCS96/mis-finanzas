import { Component, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { Category, FixedCategory } from '../models';
import { CATEGORIES } from '../utils/categories';
import { monthKey, toDateStr, todayStr } from '../utils/dates';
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

type ChipId = 'all' | 'expense' | 'income' | 'month';

// Cabecera de Historial: título, buscador, chips rápidos y panel de filtros avanzados
@Component({
  selector: 'app-history-filters',
  imports: [FormsModule, Icon],
  template: `
    <section class="history-top">
      <h1 class="view-title">Historial</h1>

      <div class="search-row">
        <label class="search-field">
          <app-icon name="search" [size]="18" />
          <input
            type="text"
            placeholder="Buscar por categoría"
            aria-label="Buscar movimientos"
            [ngModel]="filters().search"
            (ngModelChange)="set('search', $event)"
          />
        </label>
        <button
          type="button"
          class="filters-btn"
          [class.active]="panelOpen()"
          (click)="panelOpen.set(!panelOpen())"
          [attr.aria-expanded]="panelOpen()"
          aria-controls="filtros-avanzados"
        >
          <app-icon name="filter" [size]="18" />
          <span>Filtros</span>
          @if (advancedActive()) {
            <span class="filters-dot" aria-label="Hay filtros avanzados activos"></span>
          }
        </button>
      </div>

      <div class="chips" role="group" aria-label="Filtros rápidos">
        @for (c of chips; track c.id) {
          <button type="button" class="chip" [class.chip-active]="isActive(c.id)" [attr.aria-pressed]="isActive(c.id)" (click)="pick(c.id)">
            {{ c.label }}
          </button>
        }
      </div>

      @if (panelOpen()) {
        <div class="card filters-panel" id="filtros-avanzados">
          <div class="card-head">
            <h2 class="card-title">Filtros avanzados</h2>
            <div class="filters-actions">
              @if (hasFilters()) {
                <button type="button" class="link-btn" (click)="clear.emit()">Limpiar</button>
              }
              <button type="button" class="icon-btn" (click)="panelOpen.set(false)" aria-label="Cerrar filtros">
                <app-icon name="close" [size]="18" />
              </button>
            </div>
          </div>

          <div class="history-filters-grid">
            <label class="hf-field hf-field-full">
              <span class="field-label">Categoría</span>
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
              <span class="field-label">Desde</span>
              <input type="date" [ngModel]="filters().dateFrom" (ngModelChange)="set('dateFrom', $event)" />
            </label>
            <label class="hf-field">
              <span class="field-label">Hasta</span>
              <input type="date" [ngModel]="filters().dateTo" (ngModelChange)="set('dateTo', $event)" />
            </label>

            <label class="hf-field">
              <span class="field-label">Monto mínimo</span>
              <input type="number" inputmode="decimal" min="0" step="0.01" placeholder="0.00"
                [ngModel]="filters().amountMin" (ngModelChange)="set('amountMin', $event)" />
            </label>
            <label class="hf-field">
              <span class="field-label">Monto máximo</span>
              <input type="number" inputmode="decimal" min="0" step="0.01" placeholder="0.00"
                [ngModel]="filters().amountMax" (ngModelChange)="set('amountMax', $event)" />
            </label>
          </div>
        </div>
      }
    </section>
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

  // El panel avanzado es estado solo de este componente: cerrarlo no toca los filtros
  protected readonly panelOpen = signal(false);

  protected readonly chips: { id: ChipId; label: string }[] = [
    { id: 'all', label: 'Todo' },
    { id: 'expense', label: 'Gastos' },
    { id: 'income', label: 'Ingresos' },
    { id: 'month', label: 'Este mes' },
  ];

  protected readonly hasFilters = computed(() => Object.values(this.filters()).some((v) => v !== ''));

  // Rango del mes actual (para el chip "Este mes")
  private monthRange(): { from: string; to: string } {
    const key = monthKey(todayStr());
    const [y, m] = key.split('-').map(Number);
    return { from: `${key}-01`, to: toDateStr(new Date(y, m, 0)) };
  }
  private readonly monthOn = computed(() => {
    const { from, to } = this.monthRange();
    const f = this.filters();
    return f.dateFrom === from && f.dateTo === to;
  });

  // Punto en el botón "Filtros" si hay algo del panel avanzado (no cuenta el chip "Este mes")
  protected readonly advancedActive = computed(() => {
    const f = this.filters();
    return f.category !== '' || f.amountMin !== '' || f.amountMax !== '' || ((f.dateFrom !== '' || f.dateTo !== '') && !this.monthOn());
  });

  protected isActive(id: ChipId): boolean {
    const f = this.filters();
    if (id === 'all') return f.type === '' && !this.monthOn();
    if (id === 'month') return this.monthOn();
    return f.type === id;
  }

  protected pick(id: ChipId): void {
    const f = this.filters();
    if (id === 'month') {
      const { from, to } = this.monthRange();
      this.filtersChange.emit(this.monthOn() ? { ...f, dateFrom: '', dateTo: '' } : { ...f, dateFrom: from, dateTo: to });
    } else if (id === 'all') {
      this.filtersChange.emit({ ...f, type: '', ...(this.monthOn() ? { dateFrom: '', dateTo: '' } : {}) });
    } else {
      this.filtersChange.emit({ ...f, type: f.type === id ? '' : id });
    }
  }

  protected set(key: keyof Filters, value: unknown): void {
    // Un input type=number da number | null; se guarda como texto igual que en React
    const text = value == null ? '' : String(value);
    this.filtersChange.emit({ ...this.filters(), [key]: text });
  }
}
