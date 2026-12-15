import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import type { Budget } from '../models';

// Equivale a useBudget
@Injectable({ providedIn: 'root' })
export class BudgetService {
  private readonly fb = inject(FirebaseService);
  private readonly uid = computed(() => this.fb.user()?.uid ?? null);

  readonly budget = signal<Budget | null>(null);
  readonly loading = signal(true);

  constructor() {
    effect((onCleanup) => {
      const uid = this.uid();
      if (!uid) {
        this.budget.set(null);
        this.loading.set(false);
        return;
      }
      this.loading.set(true);
      const unsub = onSnapshot(
        doc(this.fb.db, 'users', uid, 'budget', 'current'),
        (snap) => {
          this.budget.set(snap.exists() ? (snap.data({ serverTimestamps: 'estimate' }) as Budget) : null);
          this.loading.set(false);
        },
        (err) => {
          console.error('Firestore budget onSnapshot error:', err);
          this.loading.set(false);
        },
      );
      onCleanup(unsub);
    });
  }

  async saveBudget(data: Budget): Promise<void> {
    await setDoc(doc(this.fb.db, 'users', this.uid()!, 'budget', 'current'), {
      ...data, updatedAt: serverTimestamp(),
    });
  }
}
