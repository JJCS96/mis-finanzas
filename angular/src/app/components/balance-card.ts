import { Component, computed, input } from '@angular/core';
import { formatMoney } from '../utils/money';
import { formatMonthLabel, monthKey, todayStr } from '../utils/dates';

@Component({
  selector: 'app-balance-card',
  template: `
    <section class="ticket balance">
      <div class="ticket-edge" aria-hidden="true"></div>
      <header class="ticket-head">
        <span class="ticket-label">BALANCE</span>
        <span class="ticket-date">{{ monthLabel }}</span>
      </header>
      <div class="ticket-rule"></div>

      <div class="balance-body">
        <div
          class="balance-bar-container"
          [class.balance-bar-empty]="!hasData()"
          role="img"
          [attr.aria-label]="'Ingresos ' + inPct() + '%, gastos ' + outPct() + '%'"
        >
          @if (hasData()) {
            <div class="balance-segment balance-segment-in" [style.width.%]="inPct()"></div>
            <div class="balance-segment balance-segment-out" [style.width.%]="outPct()"></div>
          }
        </div>

        <div class="balance-bar-labels">
          <span class="balance-bar-in">ingresos {{ money(monthIncomes()) }} ({{ inPct() }}%)</span>
          <span class="balance-bar-out">gastos {{ money(monthExpenses()) }} ({{ outPct() }}%)</span>
        </div>

        <div class="balance-divider" aria-hidden="true"></div>

        <div class="balance-row balance-net">
          <span class="balance-net-label">Balance neto</span>
          <span class="balance-net-value" [class]="netClass()">{{ money(net()) }}</span>
        </div>
      </div>
    </section>
  `,
})
export class BalanceCard {
  readonly monthIncomes = input.required<number>();
  readonly monthExpenses = input.required<number>();

  protected readonly money = formatMoney;
  protected readonly monthLabel = formatMonthLabel(monthKey(todayStr()));

  // computed = valores derivados de los inputs (en React se recalculaban en cada render)
  protected readonly net = computed(() => this.monthIncomes() - this.monthExpenses());
  protected readonly netClass = computed(() => {
    const n = this.net();
    return n > 0 ? 'balance-net-pos' : n < 0 ? 'balance-net-neg' : 'balance-net-zero';
  });
  private readonly total = computed(() => this.monthIncomes() + this.monthExpenses());
  protected readonly hasData = computed(() => this.total() > 0);
  protected readonly inPct = computed(() =>
    this.hasData() ? Math.round((this.monthIncomes() / this.total()) * 100) : 0,
  );
  protected readonly outPct = computed(() => (this.hasData() ? 100 - this.inPct() : 0));
}
