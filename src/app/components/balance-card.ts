import { Component, computed, input } from '@angular/core';
import { formatSigned } from '../utils/money';
import { formatMonthLabel, monthKey, todayStr } from '../utils/dates';

@Component({
  selector: 'app-balance-card',
  template: `
    <section class="card balance">
      <header class="card-head">
        <h2 class="card-title">Balance del mes</h2>
        <span class="card-title">{{ monthLabel }}</span>
      </header>

      <p class="balance-net-value" [class]="netClass()">{{ signed(net()) }}</p>

      <div
        class="bar bar-split"
        role="img"
        [attr.aria-label]="'Ingresos ' + inPct() + '%, gastos ' + outPct() + '%'"
      >
        @if (hasData()) {
          <div class="bar-in" [style.width.%]="inPct()"></div>
          <div class="bar-out" [style.width.%]="outPct()"></div>
        }
      </div>

      <div class="balance-bar-labels">
        <span>Ingresos <strong class="amt-pos">{{ signed(monthIncomes()) }}</strong></span>
        <span>Gastos <strong class="amt-neg">{{ signed(-monthExpenses()) }}</strong></span>
      </div>
    </section>
  `,
})
export class BalanceCard {
  readonly monthIncomes = input.required<number>();
  readonly monthExpenses = input.required<number>();

  protected readonly signed = formatSigned;
  // dates.ts devuelve el mes en MAYÚSCULAS: aquí se muestra como "Diciembre 2026"
  protected readonly monthLabel = ((l) => l.charAt(0) + l.slice(1).toLowerCase())(formatMonthLabel(monthKey(todayStr())));

  // computed = valores derivados de los inputs (en React se recalculaban en cada render)
  protected readonly net = computed(() => this.monthIncomes() - this.monthExpenses());
  protected readonly netClass = computed(() => {
    const n = this.net();
    return n > 0 ? 'amt-pos' : n < 0 ? 'amt-neg' : '';
  });
  private readonly total = computed(() => this.monthIncomes() + this.monthExpenses());
  protected readonly hasData = computed(() => this.total() > 0);
  protected readonly inPct = computed(() =>
    this.hasData() ? Math.round((this.monthIncomes() / this.total()) * 100) : 0,
  );
  protected readonly outPct = computed(() => (this.hasData() ? 100 - this.inPct() : 0));
}
