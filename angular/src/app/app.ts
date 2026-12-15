import { Component, computed, effect, inject, signal } from '@angular/core';
import { FirebaseService } from './services/firebase.service';
import { ThemeService } from './services/theme.service';
import { TodayService } from './services/today.service';
import { ExpensesService } from './services/expenses.service';
import { IncomesService } from './services/incomes.service';
import { CategoriesService } from './services/categories.service';
import { BudgetService } from './services/budget.service';
import type { Movement, MovementType } from './models';
import { monthKey, totalOf } from './utils/dates';
import { Icon } from './components/icon';
import { LoginScreen } from './components/login-screen';
import { BalanceCard } from './components/balance-card';
import { BudgetSummary } from './components/budget-summary';
import { DailyMovements } from './components/daily-movements';
import { CategoryGrid } from './components/category-grid';
import { CREATE_SENTINEL, ExpenseModal } from './components/expense-modal';
import { Toast } from './components/toast';
import { EMPTY_FILTERS, Filters, HistoryFilters } from './components/history-filters';
import { HistoryAccordion } from './components/history-accordion';
import { AnalyticsPanel } from './components/analytics-panel';
import { RecurringModal } from './components/recurring-modal';
import { BudgetModal } from './components/budget-modal';
import { CategoryEditorModal } from './components/category-editor-modal';
import { SignOutModal } from './components/sign-out-modal';
import { RecurringService } from './services/recurring.service';
import type { Category } from './models';
import { CATEGORIES, INCOME_CATEGORIES } from './utils/categories';
import { APP_VERSION } from './version';

@Component({
  selector: 'app-root',
  imports: [Icon, LoginScreen, BalanceCard, BudgetSummary, DailyMovements, CategoryGrid, ExpenseModal, Toast, HistoryFilters, HistoryAccordion,
    AnalyticsPanel, RecurringModal, BudgetModal, CategoryEditorModal, SignOutModal],
  templateUrl: './app.html',
  styleUrl: './app.css'    
})
export class App {
  private readonly firebase = inject(FirebaseService);
  private readonly themeService = inject(ThemeService);
  private readonly expensesService = inject(ExpensesService);
  private readonly incomesService = inject(IncomesService);
  private readonly categoriesService = inject(CategoriesService);
  private readonly budgetService = inject(BudgetService);
  // Al inyectarlo arranca la generación automática de recurrentes (ver RecurringService)
  private readonly recurringService = inject(RecurringService);

  protected readonly ready = this.firebase.ready;
  protected readonly user = this.firebase.user;
  protected readonly theme = this.themeService.theme;
  protected readonly today = inject(TodayService).today;

  protected readonly version = APP_VERSION;

  // Datos (equivalen a lo que devolvían los hooks)
  private readonly expenses = this.expensesService.expenses;
  private readonly incomes = this.incomesService.incomes;
  protected readonly categories = this.categoriesService.expenses.categories;
  protected readonly incomeCategories = this.categoriesService.incomes.categories;
  protected readonly budget = this.budgetService.budget;

  // Estado de la cabecera
  protected readonly filtersOpen = signal(false);
  protected readonly analyticsOpen = signal(false);
  protected readonly filters = signal<Filters>(EMPTY_FILTERS);
  protected readonly hasFilters = computed(() => Object.values(this.filters()).some((v) => v !== ''));
  // Con filtros abiertos o activos se oculta el inicio y el historial se abre solo
  protected readonly filtering = computed(() => this.filtersOpen() || this.hasFilters());
  protected readonly focused = computed(() => this.analyticsOpen() || this.filtering());
  protected readonly hideMain = this.focused;
  protected readonly expensesList = computed(() => this.expenses() || []);
  protected readonly budgetOpen = signal(false);
  protected readonly recurringOpen = signal(false);
  protected readonly signOutOpen = signal(false);
  protected readonly editingCategory = signal<{ category: Category; kind: 'gastos' | 'ingresos' } | null>(null);
  // Barra "Deshacer": se guarda qué se borró para poder restaurarlo
  protected readonly undo = signal<{ kind: MovementType; id: string; data: Omit<Movement, 'id' | 'type'> } | null>(null);
  protected readonly initial = computed(() => (this.user()?.displayName || 'U')[0]);

  // ---- Valores derivados: en React se recalculaban en cada render; aquí son computed() ----
  protected readonly movements = computed<Movement[]>(() =>
    [
      ...(this.expenses() || []).map((e) => ({ ...e, type: 'expense' as const })),
      ...(this.incomes() || []).map((i) => ({ ...i, type: 'income' as const })),
    ].sort((a, b) => millis(b) - millis(a)),
  );

  private readonly mKey = computed(() => monthKey(this.today()));
  private readonly monthExpenses = computed(() =>
    (this.expenses() || []).filter((e) => (e.date || '').startsWith(this.mKey())),
  );
  protected readonly monthTotal = computed(() => totalOf(this.monthExpenses()));
  protected readonly spentByCategory = computed(() => {
    const acc: Record<string, number> = {};
    for (const e of this.monthExpenses()) {
      acc[e.category] = (acc[e.category] || 0) + (Number(e.amount) || 0);
    }
    return acc;
  });
  protected readonly monthIncomeTotal = computed(() =>
    totalOf((this.incomes() || []).filter((i) => (i.date || '').startsWith(this.mKey()))),
  );
  protected readonly todayMovements = computed(() => this.movements().filter((m) => m.date === this.today()));

  protected readonly appError = computed(() => this.expensesService.error() || this.incomesService.error());

  // ---- Flujo "Nuevo movimiento" ----
  protected clearFilters(): void {
    this.filters.set(EMPTY_FILTERS);
  }

  protected readonly fixedExpense = CATEGORIES;
  protected readonly fixedIncome = INCOME_CATEGORIES;
  protected readonly newMovementType = signal<null | 'choose' | 'gasto' | 'ingreso'>(null);
  protected readonly modal = signal<{ category: string; kind: 'gasto' | 'ingreso' } | null>(null);
  protected readonly toast = signal<{ type: 'success' | 'error'; message: string } | null>(null);

  constructor() {
    // El toast se oculta solo a los 1.6 s (useEffect + clearTimeout en React)
    effect((onCleanup) => {
      if (!this.toast()) return;
      const id = setTimeout(() => this.toast.set(null), 1600);
      onCleanup(() => clearTimeout(id));
    });
    // La barra de deshacer se oculta a los 4.5 s. Cada nuevo borrado crea un objeto nuevo,
    // así el efecto se reinicia y el contador vuelve a empezar (como el clearTimeout de React).
    effect((onCleanup) => {
      if (!this.undo()) return;
      const id = setTimeout(() => this.undo.set(null), 4500);
      onCleanup(() => clearTimeout(id));
    });
  }

  protected showToast(t: { type: 'success' | 'error'; message: string }): void {
    this.toast.set(t);
  }

  protected openMovementModal(category: string): void {
    const kind = this.newMovementType();
    if (kind !== 'gasto' && kind !== 'ingreso') return;
    this.modal.set({ category, kind });
    this.newMovementType.set(null);
  }

  protected openCustomCategory(): void {
    this.openMovementModal(CREATE_SENTINEL);
  }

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
    if (next) {
      this.filtersOpen.set(false);
      this.filters.set(EMPTY_FILTERS);
    }
  }

  protected goHome(): void {
    this.filtersOpen.set(false);
    this.filters.set(EMPTY_FILTERS);
    this.analyticsOpen.set(false);
  }

  protected async deleteMovement(e: { id: string; type: MovementType }): Promise<void> {
    const isExpense = e.type === 'expense';
    const item = (isExpense ? this.expenses() : this.incomes())?.find((x) => x.id === e.id);
    try {
      if (isExpense) await this.expensesService.removeExpense(e.id);
      else await this.incomesService.removeIncome(e.id);
      if (item) {
        const { id: _id, ...data } = item;
        this.undo.set({ kind: e.type, id: e.id, data });
      }
    } catch (err) {
      console.error(err);
    }
  }

  protected async undoDelete(): Promise<void> {
    const u = this.undo();
    if (!u) return;
    try {
      if (u.kind === 'expense') await this.expensesService.restoreExpense(u.id, u.data);
      else await this.incomesService.restoreIncome(u.id, u.data);
      this.undo.set(null);
      this.showToast({ type: 'success', message: 'Restaurado ✓' });
    } catch (err) {
      console.error(err);
      this.undo.set(null);
    }
  }

  protected async confirmSignOut(): Promise<void> {
    try {
      await this.firebase.signOutUser();
    } catch (err) {
      console.error(err);
    }
    this.signOutOpen.set(false);
  }

  protected budgetSaved(): void {
    this.budgetOpen.set(false);
    this.showToast({ type: 'success', message: 'Presupuesto guardado ✓' });
  }

  // El lápiz de una categoría cierra el flujo de nuevo movimiento y abre el editor
  protected editCategoryOf(c: Category): void {
    const kind = this.newMovementType() === 'gasto' ? 'gastos' : 'ingresos';
    this.newMovementType.set(null);
    this.editingCategory.set({ category: c, kind });
  }

  protected categoryEdited(msg: string): void {
    this.editingCategory.set(null);
    this.showToast({ type: 'success', message: msg });
  }
}

// createdAt es un Timestamp de Firestore (null mientras el servidor no lo confirma)
function millis(m: Movement): number {
  return m.createdAt?.toMillis?.() ?? 0;
}
