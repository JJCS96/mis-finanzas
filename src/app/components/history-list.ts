import { Component, computed, input, output } from '@angular/core';
import type { Category, Movement, MovementType } from '../models';
import { groupByDate, totalOf } from '../utils/dates';
import { formatSigned } from '../utils/money';
import { DailyTicket } from './daily-ticket';
import type { Filters } from './history-filters';

// Lista del historial: una tarjeta por día, con los filtros aplicados
@Component({
  selector: 'app-history-list',
  imports: [DailyTicket],
  template: `
    <section class="history-list">
      @if (all().length === 0) {
        <p class="card-empty">Aún no hay movimientos registrados.</p>
      } @else if (dates().length === 0) {
        <p class="card-empty">Ningún movimiento coincide con los filtros.</p>
      } @else {
        @if (hasFilters()) {
          <div class="history-count">
            <p>
              {{ filtered().length }} resultado{{ filtered().length === 1 ? '' : 's' }} ·
              <strong class="history-net" [class]="net() > 0 ? 'amt-pos' : net() < 0 ? 'amt-neg' : ''">{{ signed(net()) }}</strong>
            </p>
            @if (incomeTotal() > 0 && expenseTotal() > 0) {
              <p class="history-split">
                Ingresos <span class="amt-pos">{{ signed(incomeTotal()) }}</span> ·
                Gastos <span class="amt-neg">{{ signed(-expenseTotal()) }}</span>
              </p>
            }
          </div>
        }
        <!-- track por fecha: Angular reutiliza la tarjeta de cada día en vez de recrearla -->
        @for (d of dates(); track d) {
          <app-daily-ticket
            [date]="d"
            [movements]="groups()[d]"
            [customExpenseCategories]="customCategories()"
            [customIncomeCategories]="incomeCustomCategories()"
            (delete)="delete.emit($event)"
          />
        }
      }
    </section>
  `,
})
export class HistoryList {
  readonly movements = input<Movement[]>([]);
  readonly customCategories = input<Category[]>([]);
  readonly incomeCustomCategories = input<Category[]>([]);
  readonly filters = input.required<Filters>();
  readonly delete = output<{ id: string; type: MovementType }>();

  protected readonly signed = formatSigned;

  // Primero gastos y luego ingresos (igual que groupByType en React)
  protected readonly all = computed(() => {
    const ms = this.movements();
    return [...ms.filter((m) => m.type === 'expense'), ...ms.filter((m) => m.type === 'income')];
  });

  protected readonly hasFilters = computed(() => Object.values(this.filters()).some((v) => v !== ''));

  protected readonly filtered = computed(() => {
    const all = this.all();
    if (!this.hasFilters()) return all;
    const f = this.filters();
    const search = f.search.trim().toLowerCase();
    return all.filter((e) => {
      if (f.type && !(e.type === f.type || f.type === 'all')) return false;
      if (f.category && e.category !== f.category) return false;
      if (search && !e.category.toLowerCase().includes(search)) return false;
      if (f.dateFrom && e.date < f.dateFrom) return false;
      if (f.dateTo && e.date > f.dateTo) return false;
      const amt = Number(e.amount) || 0;
      if (f.amountMin !== '' && amt < Number(f.amountMin)) return false;
      if (f.amountMax !== '' && amt > Number(f.amountMax)) return false;
      return true;
    });
  });

  protected readonly groups = computed(() => groupByDate(this.filtered()));
  protected readonly dates = computed(() => Object.keys(this.groups()).sort((a, b) => (a < b ? 1 : -1)));
  // Neto de los resultados: ingresos menos gastos
  protected readonly incomeTotal = computed(() => totalOf(this.filtered().filter((m) => m.type === 'income')));
  protected readonly expenseTotal = computed(() => totalOf(this.filtered().filter((m) => m.type === 'expense')));
  protected readonly net = computed(() => this.incomeTotal() - this.expenseTotal());
}
