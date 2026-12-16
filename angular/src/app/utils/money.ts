export function formatMoney(n: number): string {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

// Con signo explícito: +$1.00 / −$1.00 (signo menos tipográfico)
export function formatSigned(n: number): string {
  const sign = n > 0 ? '+' : n < 0 ? '−' : '';
  return sign + formatMoney(Math.abs(n));
}
