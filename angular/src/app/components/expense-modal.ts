import { Component, ElementRef, computed, effect, inject, input, output, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { Category, FixedCategory } from '../models';
import { CATEGORIES, resolveCategoryLabel } from '../utils/categories';
import { todayStr } from '../utils/dates';
import { ExpensesService } from '../services/expenses.service';
import { IncomesService } from '../services/incomes.service';
import { CategoriesService } from '../services/categories.service';
import { RecurringService } from '../services/recurring.service';
import { CUSTOM_ICONS, Icon } from './icon';
import { LoadingOverlay } from './loading-overlay';

export const CREATE_SENTINEL = '__custom__';

// Teclado numérico (NumPad en React): solo avisa qué tecla se pulsó
@Component({
  selector: 'app-numpad',
  template: `
    <div class="numpad">
      @for (k of keys; track k) {
        <button type="button" class="numpad-key" [class.numpad-back]="k === 'back'" (click)="key.emit(k)">
          {{ k === 'back' ? '⌫' : k }}
        </button>
      }
    </div>
  `,
})
export class NumPad {
  protected readonly keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'back'];
  readonly key = output<string>();
}

@Component({
  selector: 'app-expense-modal',
  imports: [FormsModule, Icon, LoadingOverlay, NumPad],
  template: `
    <div class="modal-overlay" (click)="close.emit()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-head">
          <span class="cat-icon">
            @if (isCreate) {
              <app-icon name="plus" [size]="20" />
            } @else {
              <app-icon [name]="headerIcon()" [size]="20" />
            }
          </span>
          <span class="modal-title">{{ isCreate ? 'NUEVA CATEGORÍA' : title() }}</span>
        </div>

        <div class="modal-scroll">
          @if (isCreate) {
            <div class="create-fields">
              <label class="custom-field">
                <span class="date-label">NOMBRE</span>
                <input
                  #nameInput
                  type="text"
                  [(ngModel)]="customName"
                  maxlength="24"
                  placeholder="¿En qué lo gastaste?"
                />
              </label>

              <div class="icon-picker">
                <span class="date-label">ÍCONO</span>
                <div class="icon-picker-grid">
                  @for (ic of icons; track ic) {
                    <button
                      type="button"
                      class="icon-option"
                      [class.icon-option-selected]="ic === selectedIcon()"
                      (click)="selectedIcon.set(ic)"
                      [attr.aria-label]="'Ícono ' + ic"
                      [attr.aria-pressed]="ic === selectedIcon()"
                    >
                      <app-icon [name]="ic" [size]="22" />
                    </button>
                  }
                </div>
              </div>

              @if (isDuplicate()) {
                <p class="modal-error">Esa categoría ya existe.</p>
              }
            </div>
          }

          <div class="amount-display">
            <span class="amount-currency">$</span>
            <span class="amount-value">{{ value() || '0' }}</span>
          </div>

          <app-numpad (key)="handleKey($event)" />

          <label class="date-field">
            <span class="date-label">FECHA</span>
            <input
              type="date"
              [ngModel]="date()"
              (ngModelChange)="date.set($event || today)"
              [max]="today"
            />
          </label>

          <label class="recurring-field">
            <input type="checkbox" [(ngModel)]="recurring" />
            <span class="recurring-label">Repetir cada mes</span>
          </label>

          @if (error()) {
            <p class="modal-error">{{ error() }}</p>
          }
        </div>

        <div class="modal-actions">
          <button class="btn btn-cancel" (click)="close.emit()">Cancelar</button>
          <button class="btn btn-confirm" (click)="submit()" [disabled]="!canSubmit()">
            {{ saving() ? 'Guardando…' : isCreate ? 'Crear y registrar' : 'Registrar' }}
          </button>
        </div>
      </div>

      @if (saving()) {
        <app-loading-overlay />
      }
    </div>
  `,
})
export class ExpenseModal {
  // Inputs (props en React). La categoría llega al abrir el modal y no cambia mientras vive.
  readonly category = input.required<string>();
  readonly customCategories = input<Category[]>([]);
  readonly fixedCategories = input<FixedCategory[]>(CATEGORIES);
  readonly itemKind = input<'gasto' | 'ingreso'>('gasto');
  // Outputs (callbacks onClose / onToast en React)
  readonly close = output<void>();
  readonly toast = output<{ type: 'success' | 'error'; message: string }>();

  // En vez de recibir addItem / addCategoryWithItem por props, el modal inyecta los servicios
  private readonly expensesService = inject(ExpensesService);
  private readonly incomesService = inject(IncomesService);
  private readonly categoriesService = inject(CategoriesService);
  private readonly recurringService = inject(RecurringService);

  protected readonly icons = CUSTOM_ICONS;
  protected readonly today = todayStr();

  // Estado del formulario: signals (useState). ngModel con signals = binding de dos vías.
  protected readonly value = signal('0');
  protected readonly date = signal(todayStr());
  protected recurring = signal(false);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected customName = signal('');
  protected readonly selectedIcon = signal('otros');

  private readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('nameInput');

  constructor() {
    // Equivale a autoFocus de React: enfoca el nombre cuando aparece el input
    effect(() => this.nameInput()?.nativeElement.focus());
  }

  protected get isCreate(): boolean {
    return this.category() === CREATE_SENTINEL;
  }
  private readonly amount = computed(() => parseFloat(this.value()) || 0);
  private readonly finalCategory = computed(() => (this.isCreate ? this.customName().trim() : this.category()));
  protected readonly isDuplicate = computed(
    () =>
      this.isCreate &&
      this.customCategories().some((c) => c.name.toLowerCase() === this.finalCategory().toLowerCase()),
  );
  protected readonly canSubmit = computed(
    () => this.amount() > 0 && this.finalCategory() !== '' && !this.isDuplicate() && !this.saving(),
  );
  protected readonly headerIcon = computed(() =>
    this.isCreate
      ? this.selectedIcon()
      : this.customCategories().find((c) => c.name === this.category())?.icon || this.category(),
  );
  protected readonly title = computed(() => resolveCategoryLabel(this.category(), this.fixedCategories()));

  protected handleKey(k: string): void {
    this.value.update((v) => {
      if (k === 'back') return v.length <= 1 ? '0' : v.slice(0, -1);
      if (k === '.') {
        if (v.includes('.')) return v;
        return v === '' ? '0.' : v + '.';
      }
      if (v.includes('.')) {
        const dec = v.split('.')[1] || '';
        return dec.length >= 2 ? v : v + k;
      }
      if (v === '0') return k;
      if (v.length >= 5) return v;
      return v + k;
    });
  }

  protected async submit(): Promise<void> {
    if (!this.canSubmit()) return;
    const amount = this.amount();
    const category = this.finalCategory();
    const date = this.date();
    const isGasto = this.itemKind() === 'gasto';
    this.saving.set(true);
    this.error.set(null);

    let failed = false;
    const write = (
      this.isCreate
        ? (isGasto ? this.categoriesService.expenses : this.categoriesService.incomes).addCategoryWithItem({
            amount, date, name: category, icon: this.selectedIcon(),
          })
        : isGasto
          ? this.expensesService.addExpense({ amount, category, date })
          : this.incomesService.addIncome({ amount, category, date })
    ).catch((err) => {
      failed = true;
      console.error(err);
    });
    // El ack de Firestore puede tardar; timeout de seguridad para no quedar colgado
    await Promise.race([write, new Promise((r) => setTimeout(r, 15000))]);
    this.saving.set(false);

    if (failed) {
      this.error.set('No se pudo guardar. Revisa tu conexión o los permisos.');
      return;
    }

    if (this.recurring()) {
      try {
        await this.recurringService.addRecurring({ kind: this.itemKind(), category, amount, date });
      } catch (err) {
        console.error(err);
      }
    }

    this.close.emit();
    this.toast.emit({
      type: 'success',
      message: this.isCreate ? 'Categoría creada ✓' : `${this.itemKind() === 'ingreso' ? 'Ingreso' : 'Gasto'} guardado ✓`,
    });
  }
}
