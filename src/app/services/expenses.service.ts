import { Injectable, computed, effect, inject, signal } from '@angular/core';
import {
  addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, setDoc,
} from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import type { AppError, Expense, NewItem } from '../models';

// Equivale a useExpenses
@Injectable({ providedIn: 'root' })
export class ExpensesService {
  private readonly fb = inject(FirebaseService);
  // computed: solo cambia cuando cambia el uid (no por cualquier cambio del objeto user)
  private readonly uid = computed(() => this.fb.user()?.uid ?? null);

  readonly expenses = signal<Expense[] | null>(null);
  readonly error = signal<AppError | null>(null);

  constructor() {
    // effect = useEffect([uid]). Se re-ejecuta cuando cambia el uid y onCleanup
    // cancela la suscripción anterior (el "return unsub" de React).
    effect((onCleanup) => {
      const uid = this.uid();
      this.expenses.set(null);
      this.error.set(null);
      if (!uid) return;
      const q = query(
        collection(this.fb.db, 'users', uid, 'expenses'),
        orderBy('date', 'desc'),
        orderBy('createdAt', 'desc'),
      );
      const unsub = onSnapshot(
        q,
        (snap) => {
          this.expenses.set(snap.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) }) as Expense));
          this.error.set(null);
        },
        (err) => {
          console.error('Firestore onSnapshot error:', err);
          const msg = String(err?.message || '');
          const linkMatch = msg.match(/https:\/\/console\.firebase\.google\.com[^\s"'`]+/);
          if (msg.includes('requires an index') || err?.code === 'failed-precondition') {
            this.error.set({
              message: 'Falta un índice en Firestore para ordenar los gastos.',
              link: linkMatch ? linkMatch[0] : null,
            });
          } else {
            this.error.set({
              message: 'No se pudieron cargar los datos. Revisa las reglas de Firestore y tu conexión.',
              link: null,
            });
          }
        },
      );
      onCleanup(unsub);
    });
  }

  async addExpense({ amount, category, date, ...extra }: NewItem): Promise<void> {
    await addDoc(collection(this.fb.db, 'users', this.uid()!, 'expenses'), {
      amount, category, date, createdAt: serverTimestamp(), ...extra,
    });
  }

  async removeExpense(id: string): Promise<void> {
    await deleteDoc(doc(this.fb.db, 'users', this.uid()!, 'expenses', id));
  }

  async restoreExpense(id: string, data: Omit<Expense, 'id'>): Promise<void> {
    await setDoc(doc(this.fb.db, 'users', this.uid()!, 'expenses', id), data);
  }
}
