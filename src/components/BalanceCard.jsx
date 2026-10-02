import { formatMoney } from '../utils/money'
import { formatMonthLabel, monthKey, todayStr } from '../utils/dates'

export default function BalanceCard({ monthIncomes, monthExpenses }) {
  const net = monthIncomes - monthExpenses
  const netClass = net > 0 ? 'balance-net-pos' : net < 0 ? 'balance-net-neg' : 'balance-net-zero'

  const total = monthIncomes + monthExpenses
  const hasData = total > 0
  const inPct = hasData ? Math.round((monthIncomes / total) * 100) : 0
  const outPct = hasData ? 100 - inPct : 0

  return (
    <section className="ticket balance">
      <div className="ticket-edge" aria-hidden="true" />
      <header className="ticket-head">
        <span className="ticket-label">BALANCE</span>
        <span className="ticket-date">{formatMonthLabel(monthKey(todayStr()))}</span>
      </header>
      <div className="ticket-rule" />

      <div className="balance-body">
        <div
          className={`balance-bar-container${hasData ? '' : ' balance-bar-empty'}`}
          role="img"
          aria-label={`Ingresos ${inPct}%, gastos ${outPct}%`}
        >
          {hasData && (
            <>
              <div className="balance-segment balance-segment-in" style={{ width: `${inPct}%` }} />
              <div className="balance-segment balance-segment-out" style={{ width: `${outPct}%` }} />
            </>
          )}
        </div>

        <div className="balance-bar-labels">
          <span className="balance-bar-in">
            ingresos {formatMoney(monthIncomes)} ({inPct}%)
          </span>
          <span className="balance-bar-out">
            gastos {formatMoney(monthExpenses)} ({outPct}%)
          </span>
        </div>

        <div className="balance-divider" aria-hidden="true" />

        <div className="balance-row balance-net">
          <span className="balance-net-label">Balance neto</span>
          <span className={`balance-net-value ${netClass}`}>{formatMoney(net)}</span>
        </div>
      </div>
    </section>
  )
}
