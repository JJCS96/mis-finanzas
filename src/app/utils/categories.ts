import type { Category, FixedCategory } from '../models';

// En React estas constantes vivían dentro de useExpenses / useIncomes
export const CATEGORIES: FixedCategory[] = [
  { id: 'comida', label: 'Comida' },
  { id: 'transporte', label: 'Transporte' },
  { id: 'ocio', label: 'Ocio' },
  { id: 'compras', label: 'Compras' },
  { id: 'servicios', label: 'Servicios' },
  { id: 'salud', label: 'Salud' },
  { id: 'otros', label: 'Otros' },
];

export const INCOME_CATEGORIES: FixedCategory[] = [
  { id: 'salario', label: 'Salario' },
  { id: 'freelance', label: 'Freelance' },
  { id: 'regalo', label: 'Regalo' },
  { id: 'reembolso', label: 'Reembolso' },
  { id: 'ventas', label: 'Ventas' },
  { id: 'otros', label: 'Otros' },
];

export function categoryLabel(id: string): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export function resolveCategoryLabel(name: string, fixed: FixedCategory[] = CATEGORIES): string {
  return fixed.find((c) => c.id === name)?.label ?? name;
}

export function resolveCategoryIcon(
  name: string,
  customCategories: Category[] = [],
  fixed: FixedCategory[] = CATEGORIES,
): string | null {
  if (fixed.some((c) => c.id === name)) return name;
  return customCategories.find((c) => c.name === name)?.icon ?? null;
}
