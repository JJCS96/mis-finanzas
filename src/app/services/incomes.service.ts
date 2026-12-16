import { Injectable, computed, effect, inject, signal } from '@angular/core';
import {
  addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, setDoc,
} from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import type { AppError, Income, NewItem } from '../models';

// Equivale a useIncomes
@Injectable({ providedIn: 'root' })
export class IncomesService {
  private readonly fb = inject(FirebaseService);
  private readonly uid = computed(() => this.fb.user()?.uid ?? null);

  readonly incomes = signal<Income[] | null>(null);
  readonly error = signal<AppError | null>(null);

  constructor() {
    effect((onCleanup) => {
      const uid = this.uid();
      this.incomes.set(null);
      this.error.set(null);
      if (!uid) return;
      const q = query(
        collection(this.fb.db, 'users', uid, 'incomes'),
        orderBy('date', 'desc'),
        orderBy('createdAt', 'desc'),
      );
      const unsub = onSnapshot(
        q,
        (snap) => {
          this.incomes.set(snap.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) }) as Income));
          this.error.set(null);
        },
        (err) => {
          console.error('Firestore incomes onSnapshot error:', err);
          this.error.set({ message: String(err?.message || err), link: null });
        },
      );
      onCleanup(unsub);
    });
  }

  async addIncome({ amount, category, date, ...extra }: NewItem): Promise<void> {
    await addDoc(collection(this.fb.db, 'users', this.uid()!, 'incomes'), {
      amount, category, date, createdAt: serverTimestamp(), ...extra,
    });
  }

  async removeIncome(id: string): Promise<void> {
    await deleteDoc(doc(this.fb.db, 'users', this.uid()!, 'incomes', id));
  }

  async restoreIncome(id: string, data: Omit<Income, 'id'>): Promise<void> {
    await setDoc(doc(this.fb.db, 'users', this.uid()!, 'incomes', id), data);
  }
}
