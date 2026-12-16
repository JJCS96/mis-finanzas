import type { Item } from '../models';

export function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function todayStr(): string {
  return toDateStr(new Date());
}

export function formatDateLabel(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  if (iso === todayStr()) return 'HOY';
  return d
    .toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    .toUpperCase();
}

export function formatDateShort(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase();
}

export function groupByDate<T extends { date: string }>(items: T[]): Record<string, T[]> {
  const groups: Record<string, T[]> = {};
  for (const e of items) {
    (groups[e.date] ??= []).push(e);
  }
  return groups;
}

export function totalOf(list: Pick<Item, 'amount'>[]): number {
  return list.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);
}

export function monthKey(iso: string = todayStr()): string {
  return iso.slice(0, 7);
}

export function formatMonthLabel(key: string): string {
  const [y, m] = key.split('-');
  const d = new Date(Number(y), Number(m) - 1, 1);
  return d.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }).toUpperCase();
}
