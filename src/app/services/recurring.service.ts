import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import {
  addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, runTransaction, serverTimestamp, updateDoc,
} from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import { TodayService } from './today.service';
import type { Recurring } from '../models';
import { PendingMonth, pendingRecurringMonths, recurringMovementId } from '../utils/recurring';

// Equivale a useRecurring + el efecto de App.jsx que genera los pendientes
@Injectable({ providedIn: 'root' })
export class RecurringService {
  private readonly fb = inject(FirebaseService);
  private readonly today = inject(TodayService).today;
  private readonly uid = computed(() => this.fb.user()?.uid ?? null);

  readonly recurring = signal<Recurring[] | null>(null);
  readonly error = signal<string | null>(null);
  // Recurrentes con una generación en curso, para no lanzar dos transacciones a la vez
  private readonly inFlight = new Set<string>();

  constructor() {
    effect((onCleanup) => {
      const uid = this.uid();
      this.recurring.set(null);
      this.error.set(null);
      if (!uid) return;
      const q = query(collection(this.fb.db, 'users', uid, 'recurring'), orderBy('createdAt', 'desc'));
      const unsub = onSnapshot(
        q,
        (snap) => {
          this.recurring.set(
            snap.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) }) as Recurring),
          );
          this.error.set(null);
        },
        (err) => {
          console.error('Firestore recurring onSnapshot error:', err);
          this.error.set(String(err?.message || err));
        },
      );
      onCleanup(unsub);
    });

    // Genera los pendientes. Se re-evalúa cuando cambian los recurrentes o el día
    effect(() => {
      const uid = this.uid();
      const list = this.recurring();
      const today = this.today();
      if (!uid || list === null) return;
      list.forEach((r) => {
        const pending = pendingRecurringMonths(r, today);
        if (pending.length === 0 || this.inFlight.has(r.id)) return;
        this.inFlight.add(r.id);
        untracked(() => this.generateRecurring(r, pending))
          .catch((err) => console.error('Fallo al generar recurrente:', err))
          .finally(() => this.inFlight.delete(r.id));
      });
    });
  }

  async addRecurring(p: { kind: 'gasto' | 'ingreso'; category: string; amount: number; date: string }): Promise<void> {
    await addDoc(collection(this.fb.db, 'users', this.uid()!, 'recurring'), {
      kind: p.kind,
      category: p.category,
      amount: p.amount,
      dayOfMonth: Number(p.date.slice(8, 10)),
      lastGenerated: p.date.slice(0, 7),
      createdAt: serverTimestamp(),
    });
  }

  async editRecurring(id: string, data: { amount: number; category: string; dayOfMonth: number }): Promise<void> {
    await updateDoc(doc(this.fb.db, 'users', this.uid()!, 'recurring', id), data);
  }

  async removeRecurring(id: string): Promise<void> {
    await deleteDoc(doc(this.fb.db, 'users', this.uid()!, 'recurring', id));
  }

  /**
   * Crea los movimientos pendientes y avanza `lastGenerated` en UNA transacción.
   * Cada movimiento usa un id fijo por mes (rec-{id}-{YYYY-MM}): si otro dispositivo
   * (p. ej. la app React) ya lo creó, la transacción lo encuentra y no lo duplica.
   */
  async generateRecurring(r: Recurring, pending: PendingMonth[]): Promise<number> {
    if (pending.length === 0) return 0;
    const uid = this.uid()!;
    const db = this.fb.db;
    const collectionName = r.kind === 'ingreso' ? 'incomes' : 'expenses';
    const recurringRef = doc(db, 'users', uid, 'recurring', r.id);
    const movementRefs = pending.map((p) =>
      doc(db, 'users', uid, collectionName, recurringMovementId(r.id, p.month)),
    );

    return runTransaction(db, async (tx) => {
      // En una transacción, todas las lecturas van antes que las escrituras
      const recurringSnap = await tx.get(recurringRef);
      const movementSnaps = await Promise.all(movementRefs.map((ref) => tx.get(ref)));
      if (!recurringSnap.exists()) return 0;

      let created = 0;
      movementSnaps.forEach((snap, i) => {
        if (snap.exists()) return;
        tx.set(movementRefs[i], {
          amount: Number(r.amount) || 0,
          category: r.category,
          date: pending[i].date,
          recurringId: r.id,
          recurringMonth: pending[i].month,
          createdAt: serverTimestamp(),
        });
        created++;
      });
      tx.update(recurringRef, { lastGenerated: pending[pending.length - 1].month });
      return created;
    });
  }
}
