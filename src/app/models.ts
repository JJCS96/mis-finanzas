import type { Timestamp } from 'firebase/firestore';

// Gasto o ingreso: users/{uid}/expenses | users/{uid}/incomes
export interface Item {
  id: string;
  amount: number;
  category: string; // id de categoría fija o nombre de categoría personalizada
  date: string; // YYYY-MM-DD
  createdAt?: Timestamp | null;
  recurringId?: string;
}
export type Expense = Item;
export type Income = Item;

// Item ya mezclado en la lista de movimientos (en React: { ...e, type: 'expense' })
export type MovementType = 'expense' | 'income';
export type Movement = Item & { type: MovementType };

// Datos para crear un item (sin id ni createdAt, los pone Firestore)
export interface NewItem {
  amount: number;
  category: string;
  date: string;
  recurringId?: string;
}

// Categoría fija (constante en el código)
export interface FixedCategory {
  id: string;
  label: string;
}

// Categoría personalizada: users/{uid}/categories | incomeCategories
export interface Category {
  id: string;
  name: string;
  icon: string;
  createdAt?: Timestamp | null;
}

// Presupuesto: users/{uid}/budget/current
export interface Budget {
  mode: 'general' | 'category';
  general?: number;
  categories?: Record<string, number>;
  updatedAt?: Timestamp | null;
}

export interface AppError {
  message: string;
  link: string | null;
}

// Movimiento recurrente: users/{uid}/recurring
export interface Recurring {
  id: string;
  kind: 'gasto' | 'ingreso';
  category: string;
  amount: number;
  dayOfMonth: number;
  lastGenerated?: string; // YYYY-MM
  createdAt?: Timestamp | null;
}
