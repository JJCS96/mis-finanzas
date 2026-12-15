import { Injectable, computed, effect, inject, signal } from '@angular/core';
import {
  collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, writeBatch,
} from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import type { Category } from '../models';

// Equivale a useCategories(uid, kind). En React se llamaba dos veces con distinto `kind`;
// aquí es una clase con una instancia por tipo (se crea dentro de CategoriesService,
// que es quien tiene el contexto de inyección que necesita inject()/effect()).
export class CategoryStore {
  private readonly fb = inject(FirebaseService);
  private readonly uid = computed(() => this.fb.user()?.uid ?? null);
  private readonly catCol: string;
  private readonly itemCol: string;

  readonly categories = signal<Category[]>([]);
  readonly error = signal<string | null>(null);

  constructor(kind: 'expenses' | 'incomes') {
    this.catCol = kind === 'incomes' ? 'incomeCategories' : 'categories';
    this.itemCol = kind === 'incomes' ? 'incomes' : 'expenses';

    effect((onCleanup) => {
      const uid = this.uid();
      this.categories.set([]);
      this.error.set(null);
      if (!uid) return;
      const q = query(collection(this.fb.db, 'users', uid, this.catCol), orderBy('createdAt', 'asc'));
      const unsub = onSnapshot(
        q,
        (snap) => {
          this.categories.set(snap.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) }) as Category));
          this.error.set(null);
        },
        (err) => {
          console.error(`Firestore ${this.catCol} onSnapshot error:`, err);
          this.error.set(String(err?.message || err));
        },
      );
      onCleanup(unsub);
    });
  }

  async addCategoryWithItem(p: { amount: number; date: string; name: string; icon: string }): Promise<void> {
    const uid = this.uid()!;
    const batch = writeBatch(this.fb.db);
    batch.set(doc(collection(this.fb.db, 'users', uid, this.catCol)), {
      name: p.name, icon: p.icon, createdAt: serverTimestamp(),
    });
    batch.set(doc(collection(this.fb.db, 'users', uid, this.itemCol)), {
      amount: p.amount, category: p.name, date: p.date, createdAt: serverTimestamp(),
    });
    await batch.commit();
  }

  async editCategory(
    categoryId: string,
    _oldName: string,
    data: { name: string; icon: string },
    itemIds: string[],
  ): Promise<void> {
    const uid = this.uid()!;
    const batch = writeBatch(this.fb.db);
    batch.update(doc(this.fb.db, 'users', uid, this.catCol, categoryId), { name: data.name, icon: data.icon });
    for (const id of itemIds) {
      batch.update(doc(this.fb.db, 'users', uid, this.itemCol, id), { category: data.name });
    }
    await batch.commit();
  }

  async deleteCategory(categoryId: string): Promise<void> {
    await deleteDoc(doc(this.fb.db, 'users', this.uid()!, this.catCol, categoryId));
  }
}

@Injectable({ providedIn: 'root' })
export class CategoriesService {
  readonly expenses = new CategoryStore('expenses'); // categorías de gastos
  readonly incomes = new CategoryStore('incomes'); // categorías de ingresos
}
