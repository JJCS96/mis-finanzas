import { Component, computed, input, output } from '@angular/core';
import type { Budget, Category } from '../models';
import { CATEGORIES } from '../utils/categories';
import { formatMoney } from '../utils/money';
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
    <section class="card budget">
      <header class="card-head">
        <h2 class="card-title">Presupuesto</h2>
        <span class="budget-head-right">
          @if (generalLimit() > 0) {
            <span class="card-title budget-pct">{{ generalPct() }}%</span>
          }
          <button type="button" class="budget-edit" (click)="config.emit()" aria-label="Editar presupuesto">
            <app-icon name="pencil" [size]="16" />
          </button>
        </span>
      </header>

      @if (!budget()) {
        <p class="card-empty">Aún no defines un presupuesto. Toca el lápiz para crear uno.</p>
      } @else if (generalLimit() > 0) {
        <div class="bar" role="progressbar" aria-label="Presupuesto del mes" [attr.aria-valuenow]="min100(generalPct())" aria-valuemin="0" aria-valuemax="100">
          <div class="bar-fill" [style.width.%]="min100(generalPct())" [attr.data-level]="level(generalPct())"></div>
        </div>
        <p class="budget-text">
          <span class="num">{{ money(monthTotal()) }}</span> de <span class="num">{{ money(generalLimit()) }}</span> ·
          @if (generalLimit() >= monthTotal()) {
            te quedan <span class="num">{{ money(generalLimit() - monthTotal()) }}</span>
          } @else {
            te pasaste por <span class="num">{{ money(monthTotal() - generalLimit()) }}</span>
          }
        </p>
        @if (generalPct() >= 100) {
          <p class="budget-alert budget-alert-over">Excediste tu presupuesto del mes ({{ generalPct() }}%).</p>
        } @else if (generalPct() >= warnPct) {
          <p class="budget-alert budget-alert-warn">Ya gastaste el {{ generalPct() }}% de tu presupuesto del mes.</p>
        }
      } @else if (catRows().length > 0) {
        <div class="budget-cats">
          @for (r of catRows(); track r.k) {
            <div class="budget-cat">
              <div class="budget-cat-head">
                <span class="budget-cat-name">
                  <span class="row-cat-icon"><app-icon [name]="r.icon" [size]="16" /></span>
                  <span class="row-cat">{{ r.label }}</span>
                </span>
                <span class="budget-cat-amount">{{ money(r.spent) }} / {{ money(r.limit) }} · {{ r.percent }}%</span>
              </div>
              <div class="bar">
                <div class="bar-fill" [style.width.%]="min100(r.percent)" [attr.data-level]="level(r.percent)"></div>
              </div>
              @if (r.percent >= 100) {
                <p class="budget-alert budget-alert-over">Excediste tu presupuesto en {{ r.label }}.</p>
              } @else if (r.percent >= warnPct) {
                <p class="budget-alert budget-alert-warn">Ya gastaste el {{ r.percent }}% de tu presupuesto en {{ r.label }}.</p>
              }
            </div>
          }
        </div>
      } @else {
        <p class="card-empty">Define montos por categoría para ver su progreso.</p>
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
