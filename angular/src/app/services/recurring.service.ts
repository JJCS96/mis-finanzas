import { Injectable, computed, inject } from '@angular/core';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { FirebaseService } from './firebase.service';

// Equivale a useRecurring. Por ahora solo addRecurring (lo usa el modal de "Repetir cada mes");
// listar, editar, borrar y generar recurrentes llega en el paso 5.
@Injectable({ providedIn: 'root' })
export class RecurringService {
  private readonly fb = inject(FirebaseService);
  private readonly uid = computed(() => this.fb.user()?.uid ?? null);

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
}
