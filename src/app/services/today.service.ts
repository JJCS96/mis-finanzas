import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { todayStr } from '../utils/dates';

// Equivale a useToday: fecha de hoy que se refresca sola (cada minuto y al volver a la app)
@Injectable({ providedIn: 'root' })
export class TodayService {
  readonly today = signal(todayStr());

  constructor() {
    const refresh = () => this.today.set(todayStr());
    const timer = setInterval(refresh, 60 * 1000);
    document.addEventListener('visibilitychange', refresh);
    // DestroyRef.onDestroy = el return () => {...} del useEffect
    inject(DestroyRef).onDestroy(() => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    });
  }
}
