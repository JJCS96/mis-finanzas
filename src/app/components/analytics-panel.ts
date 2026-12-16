import { Component, computed, inject, input } from '@angular/core';
import type { Category, Expense } from '../models';
import { resolveCategoryIcon, resolveCategoryLabel } from '../utils/categories';
import { toDateStr, totalOf } from '../utils/dates';
import { formatMoney } from '../utils/money';
import { TodayService } from '../services/today.service';
import { Icon } from './icon';

function weekStart(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00`);
  const dow = d.getDay();
  d.setDate(d.getDate() + (dow === 0 ? -6 : 1 - dow));
  return toDateStr(d);
}

function addDays(dateStr: string, n: number): string {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + n);
  return toDateStr(d);
}

@Component({
  selector: 'app-analytics-panel',
  imports: [Icon],
  template: `
    <section class="analytics-panel">
      <h1 class="view-title">Análisis</h1>

      <div class="card analytics-block">
        <h2 class="card-title">Categoría con más gasto</h2>
        @if (top(); as t) {
          <div class="analytics-top">
            <span class="movement-icon"><app-icon [name]="topIcon()" [size]="20" /></span>
            <span class="analytics-cat-name">{{ topLabel() }}</span>
            <span class="analytics-amount">{{ money(t.total) }}</span>
          </div>
          <p class="analytics-sub">{{ topPct() }}% de tu gasto esta semana</p>
        } @else {
          <p class="analytics-empty">Sin gastos esta semana.</p>
        }
      </div>

      <div class="card analytics-block">
        <h2 class="card-title">Esta semana vs la anterior</h2>
        <div class="analytics-row"><span>Semana anterior</span><span class="analytics-num">{{ money(lastWeek().total) }}</span></div>
        <div class="analytics-row"><span>Esta semana</span><span class="analytics-num">{{ money(thisWeek().total) }}</span></div>
        <p class="analytics-diff" [class]="direction() === 'up' ? 'amt-neg' : direction() === 'down' ? 'amt-pos' : ''">{{ arrow() }} {{ diffLabel() }} vs la semana anterior</p>
      </div>

      <div class="card analytics-block">
        <h2 class="card-title">Tendencia: últimas 4 semanas</h2>
        @if (listed().length === 0) {
          <p class="analytics-empty">Sin gastos en las últimas semanas.</p>
        } @else {
          @for (w of listed(); track w.start) {
            <div class="analytics-row"><span>{{ fmtWeek(w.start) }}</span><span class="analytics-num">{{ money(w.total) }}</span></div>
          }
          @if (insufficient()) {
            <p class="analytics-empty">Aún no hay suficiente historial para ver una tendencia.</p>
          } @else {
            <p class="analytics-trend" [class]="trend() === 'up' ? 'amt-neg' : trend() === 'down' ? 'amt-pos' : ''">{{ trendText() }}</p>
          }
        }
      </div>
    </section>
  `,
})
export class AnalyticsPanel {
  readonly expenses = input<Expense[]>([]);
  readonly customCategories = input<Category[]>([]);

  private readonly today = inject(TodayService).today;
  protected readonly money = formatMoney;

  // Las 4 últimas semanas (lunes a domingo), de la más reciente a la más antigua
  private readonly weeks = computed(() => {
    const thisStart = weekStart(this.today());
    const all = this.expenses();
    return [0, 1, 2, 3].map((i) => {
      const start = addDays(thisStart, -7 * i);
      const end = addDays(start, 7);
      const items = all.filter((e) => e.date >= start && e.date < end);
      return { start, total: totalOf(items), items };
    });
  });
  protected readonly thisWeek = computed(() => this.weeks()[0]);
  protected readonly lastWeek = computed(() => this.weeks()[1]);
  protected readonly listed = computed(() => this.weeks().filter((w) => w.total > 0));

  protected readonly top = computed(() => {
    const byCat: Record<string, number> = {};
    for (const e of this.thisWeek().items) byCat[e.category] = (byCat[e.category] || 0) + (Number(e.amount) || 0);
    const entry = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
    return entry ? { name: entry[0], total: entry[1] } : null;
  });
  protected readonly topIcon = computed(() => {
    const t = this.top();
    return (t && resolveCategoryIcon(t.name, this.customCategories())) || 'otros';
  });
  protected readonly topLabel = computed(() => resolveCategoryLabel(this.top()?.name ?? ''));
  protected readonly topPct = computed(() => {
    const total = this.thisWeek().total;
    return total > 0 ? Math.round(((this.top()?.total ?? 0) / total) * 100) : 0;
  });

  private readonly diffPct = computed(() => {
    const last = this.lastWeek().total;
    return last > 0 ? Math.round(((this.thisWeek().total - last) / last) * 100) : null;
  });
  protected readonly direction = computed(() => {
    const [a, b] = [this.thisWeek().total, this.lastWeek().total];
    return a > b ? 'up' : a < b ? 'down' : 'flat';
  });
  protected readonly arrow = computed(() => (this.direction() === 'up' ? '↑' : this.direction() === 'down' ? '↓' : '→'));
  protected readonly diffLabel = computed(() => {
    const d = this.diffPct();
    return d !== null ? `${Math.abs(d)}%` : this.thisWeek().total > 0 ? '' : '0%';
  });

  private readonly trendWeeks = computed(() => this.listed().slice(0, 3).map((w) => w.total));
  protected readonly insufficient = computed(() => this.trendWeeks().length < 3);
  protected readonly trend = computed(() => {
    const t = this.trendWeeks();
    if (t.length >= 3) {
      const [latest, mid, oldest] = t;
      if (oldest < mid && mid < latest) return 'up';
      if (oldest > mid && mid > latest) return 'down';
    }
    return 'flat';
  });
  protected readonly trendText = computed(() =>
    this.trend() === 'up' ? 'Tendencia: ↑ subiendo' : this.trend() === 'down' ? 'Tendencia: ↓ bajando' : 'Tendencia: → estable',
  );

  protected fmtWeek(d: string): string {
    const l = new Date(`${d}T00:00:00`).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
    return l.charAt(0).toUpperCase() + l.slice(1);
  }
}
