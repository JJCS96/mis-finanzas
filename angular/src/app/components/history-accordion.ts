import { Component, computed, input, output, signal } from '@angular/core';
import type { Category, FixedCategory, Movement, MovementType } from '../models';
import { CATEGORIES } from '../utils/categories';
import { formatDateShort, groupByDate, totalOf } from '../utils/dates';
import { formatMoney } from '../utils/money';
import { DailyTicket } from './daily-ticket';
import { Icon } from './icon';
import type { Filters } from './history-filters';

@Component({
  selector: 'app-history-accordion',
  imports: [DailyTicket, Icon],
  template: `
    <section class="history">
      @if (!forceOpen()) {
        <button class="history-toggle" (click)="open.set(!open())" [attr.aria-expanded]="open()">
          <span class="history-label">
            VER HISTORIAL COMPLETO
            <span class="history-meta">
              {{ all().length }} {{ all().length === 1 ? 'movimiento' : 'movimientos' }} · {{ money(totalAll()) }}
            </span>
          </span>
          <app-icon name="chevron" [size]="18" [open]="open()" />
        </button>
      }

      @if (expanded()) {
        <div class="history-body">
          @if (all().length === 0) {
            <p class="ticket-empty">{{ emptyText() }}</p>
          } @else if (dates().length === 0) {
            <p class="ticket-empty">{{ noMatchText() }}</p>
          } @else {
            @if (hasFilters()) {
              <p class="history-count">
                {{ filtered().length }} resultado{{ filtered().length === 1 ? '' : 's' }} · {{ money(filteredTotal()) }}
              </p>
            }
            <!-- track por fecha: Angular reutiliza el ticket de cada día en vez de recrearlo -->
            @for (d of dates(); track d) {
              <app-daily-ticket
                [date]="shortDate(d)"
                [expenses]="groups()[d]"
                [customCategories]="customCategories()"
                [fixedCategories]="fixedCategories()"
                [incomeCustomCategories]="incomeCustomCategories()"
                [emptyText]="ticketEmptyText()"
                [tone]="tone()"
                (delete)="delete.emit($event)"
              />
            }
          }
        </div>
      }
    </section>
  `,
})
export class HistoryAccordion {
  readonly movements = input<Movement[]>([]);
  readonly customCategories = input<Category[]>([]);
  readonly fixedCategories = input<FixedCategory[]>(CATEGORIES);
  readonly incomeCustomCategories = input<Category[]>([]);
  readonly filters = input.required<Filters>();
  readonly forceOpen = input(false);
  readonly emptyText = input('Aún no hay gastos anteriores.');
  readonly noMatchText = input('Ningún gasto coincide con los filtros.');
  readonly ticketEmptyText = input('Sin gastos registrados.');
  readonly tone = input<'gasto' | 'ingreso'>('gasto');
  readonly delete = output<{ id: string; type: MovementType }>();

  protected readonly money = formatMoney;
  protected readonly shortDate = formatDateShort;
  protected readonly open = signal(false);
  protected readonly expanded = computed(() => this.forceOpen() || this.open());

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
  protected readonly filteredTotal = computed(() => totalOf(this.filtered()));
  protected readonly totalAll = this.filteredTotal;
}
