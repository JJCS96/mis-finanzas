import { Component, computed, input, output } from '@angular/core';
import type { Budget, Category } from '../models';
import { CATEGORIES } from '../utils/categories';
import { formatMoney } from '../utils/money';
import { formatMonthLabel, monthKey, todayStr } from '../utils/dates';
import { Icon } from './icon';

const WARN_PCT = 90;

function pct(spent: number, limit: number): number {
  if (!limit || limit <= 0) return 0;
  return Math.round((spent / limit) * 100);
}

interface CatRow {
  k: string; icon: string; label: string; limit: number; spendKey: string; spent: number; percent: number;
}

@Component({
  selector: 'app-budget-summary',
  imports: [Icon],
  template: `
    <section class="ticket budget">
      <div class="ticket-edge" aria-hidden="true"></div>
      <header class="ticket-head">
        <span class="ticket-label">PRESUPUESTO</span>
        <span class="budget-head-right">
          <span class="ticket-date">{{ monthLabel }}</span>
          <button class="budget-edit" (click)="config.emit()" aria-label="Configurar presupuesto">
            <app-icon name="pencil" [size]="13" />
            EDITAR
          </button>
        </span>
      </header>
      <div class="ticket-rule"></div>

      <div class="budget-total-row">
        <span class="row-cat">GASTADO ESTE MES</span>
        <span class="budget-total-amount">{{ money(monthTotal()) }}</span>
      </div>

      @if (!budget()) {
        <p class="budget-empty">Sin presupuesto configurado. Toca EDITAR para definir uno.</p>
      } @else if (generalLimit() > 0) {
        <div class="budget-body">
          <div class="budget-bar-label">
            <span>{{ money(monthTotal()) }} de {{ money(generalLimit()) }}</span>
            <span>{{ generalPct() }}%</span>
          </div>
          <div class="budget-bar">
            <div class="budget-bar-fill" [style.width.%]="min100(generalPct())" [attr.data-level]="level(generalPct())"></div>
          </div>
          @if (generalPct() >= 100) {
            <p class="budget-alert budget-alert-over">Excediste tu presupuesto del mes ({{ generalPct() }}%).</p>
          } @else if (generalPct() >= warnPct) {
            <p class="budget-alert budget-alert-warn">Ya gastaste el {{ generalPct() }}% de tu presupuesto del mes.</p>
          }
        </div>
      } @else if (catRows().length > 0) {
        <div class="budget-body">
          <div class="budget-cats">
            @for (r of catRows(); track r.k) {
              <div class="budget-cat">
                <div class="budget-cat-head">
                  <span class="budget-cat-name">
                    <span class="row-cat-icon"><app-icon [name]="r.icon" [size]="13" /></span>
                    <span class="row-cat">{{ r.label }}</span>
                  </span>
                  <span class="budget-cat-amount">{{ money(r.spent) }} / {{ money(r.limit) }} · {{ r.percent }}%</span>
                </div>
                <div class="budget-bar">
                  <div class="budget-bar-fill" [style.width.%]="min100(r.percent)" [attr.data-level]="level(r.percent)"></div>
                </div>
                @if (r.percent >= 100) {
                  <p class="budget-alert budget-alert-over">Excediste tu presupuesto en {{ r.label }}.</p>
                } @else if (r.percent >= warnPct) {
                  <p class="budget-alert budget-alert-warn">Ya gastaste el {{ r.percent }}% de tu presupuesto en {{ r.label }}.</p>
                }
              </div>
            }
          </div>
        </div>
      } @else {
        <p class="budget-empty">Define montos por categoría para ver su progreso.</p>
      }
    </section>
  `,
})
export class BudgetSummary {
  readonly monthTotal = input.required<number>();
  readonly spentByCategory = input.required<Record<string, number>>();
  readonly budget = input<Budget | null>(null);
  readonly customCategories = input<Category[]>([]);
  // output() = callback por props (onConfig) en React
  readonly config = output<void>();

  protected readonly money = formatMoney;
  protected readonly warnPct = WARN_PCT;
  protected readonly monthLabel = formatMonthLabel(monthKey(todayStr()));

  protected readonly generalLimit = computed(() => {
    const b = this.budget();
    return b?.mode === 'general' ? Number(b.general) || 0 : 0;
  });
  protected readonly generalPct = computed(() => pct(this.monthTotal(), this.generalLimit()));

  protected readonly catRows = computed<CatRow[]>(() => {
    const b = this.budget();
    if (b?.mode !== 'category') return [];
    const spentBy = this.spentByCategory();
    return [
      ...CATEGORIES.map((c) => ({
        k: c.id, icon: c.id, label: c.label, limit: Number(b.categories?.[c.id]) || 0, spendKey: c.id,
      })),
      ...this.customCategories().map((c) => ({
        k: c.id, icon: c.icon, label: c.name, limit: Number(b.categories?.[c.name]) || 0, spendKey: c.name,
      })),
    ]
      .filter((r) => r.limit > 0)
      .map((r) => {
        const spent = Number(spentBy[r.spendKey]) || 0;
        return { ...r, spent, percent: pct(spent, r.limit) };
      });
  });

  protected min100(p: number): number {
    return Math.min(p, 100);
  }
  protected level(p: number): 'over' | 'warn' | 'ok' {
    return p >= 100 ? 'over' : p >= WARN_PCT ? 'warn' : 'ok';
  }
}
