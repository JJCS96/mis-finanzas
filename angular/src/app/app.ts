import { Component, computed, inject, signal } from '@angular/core';
import { FirebaseService } from './services/firebase.service';
import { ThemeService } from './services/theme.service';
import { Icon } from './components/icon';
import { LoginScreen } from './components/login-screen';

@Component({
  selector: 'app-root',
  imports: [Icon, LoginScreen],
  templateUrl: './app.html',
})
export class App {
  private readonly firebase = inject(FirebaseService);
  protected readonly themeService = inject(ThemeService);

  protected readonly ready = this.firebase.ready;
  protected readonly user = this.firebase.user;
  protected readonly theme = this.themeService.theme;

  // Estado de la cabecera (en React: useState). Aún sin lógica de filtros/análisis/etc.
  protected readonly filtersOpen = signal(false);
  protected readonly analyticsOpen = signal(false);
  protected readonly hasFilters = signal(false); // se conectará en el paso 4
  protected readonly focused = computed(() => this.analyticsOpen() || this.filtersOpen() || this.hasFilters());

  protected readonly initial = computed(() => (this.user()?.displayName || 'U')[0]);

  protected toggleTheme(): void {
    this.themeService.toggle();
  }

  protected toggleFilters(): void {
    this.analyticsOpen.set(false);
    this.filtersOpen.update((o) => !o);
  }

  protected toggleAnalytics(): void {
    const next = !this.analyticsOpen();
    this.analyticsOpen.set(next);
    if (next) this.filtersOpen.set(false);
  }

  protected goHome(): void {
    this.filtersOpen.set(false);
    this.analyticsOpen.set(false);
  }
}
