import { Component, ElementRef, computed, effect, inject, input, output, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { Category } from '../models';
import { CATEGORIES, INCOME_CATEGORIES } from '../utils/categories';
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
        <button type="button" class="numpad-key" [class.numpad-back]="k === 'back'" [attr.aria-label]="k === 'back' ? 'Borrar' : null" (click)="key.emit(k)">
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

// Pantalla completa "Nuevo gasto / Nuevo ingreso": junta tipo, categoría, monto y fecha.
// Reemplaza al flujo anterior (elegir tipo -> cuadrícula -> ExpenseModal).
@Component({
  selector: 'app-new-movement',
  imports: [FormsModule, Icon, LoadingOverlay, NumPad],
  template: `
    <div class="screen" role="dialog" aria-modal="true" [attr.aria-label]="title()">
      <div class="screen-head">
        <div class="screen-col screen-head-row">
          <button type="button" class="hdr-btn" (click)="close.emit()" aria-label="Volver">
            <app-icon name="arrow-left" [size]="22" />
          </button>
          <h1 class="screen-title">{{ title() }}</h1>
        </div>
      </div>

      <div class="screen-scroll">
        <div class="screen-col screen-stack">
          <div class="seg" role="group" aria-label="Tipo de movimiento">
            <button type="button" class="seg-btn" [class.active]="kind() === 'gasto'" [attr.aria-pressed]="kind() === 'gasto'" (click)="setKind('gasto')">Gasto</button>
            <button type="button" class="seg-btn" [class.active]="kind() === 'ingreso'" [attr.aria-pressed]="kind() === 'ingreso'" (click)="setKind('ingreso')">Ingreso</button>
          </div>

          <div class="section-head">
            <h2 class="card-title">Categoría</h2>
            @if (customs().length > 0) {
              <button type="button" class="link-btn" [attr.aria-pressed]="editMode()" (click)="editMode.set(!editMode())">
                <app-icon name="pencil" [size]="14" />
                {{ editMode() ? 'Listo' : 'Editar categorías' }}
              </button>
            }
          </div>
          @if (editMode()) {
            <p class="screen-hint">Toca una categoría personalizada para editarla o eliminarla.</p>
          }
          <div class="chips chips-wrap" role="group" aria-label="Categorías">
            @for (c of fixed(); track c.id) {
              <button
                type="button"
                class="chip"
                [class.chip-active]="selected() === c.id"
                [attr.aria-pressed]="selected() === c.id"
                [disabled]="editMode()"
                (click)="choose(c.id)"
              >
                <app-icon [name]="c.id" [size]="18" />
                {{ c.label }}
              </button>
            }
            @for (c of customs(); track c.id) {
              <button
                type="button"
                class="chip"
                [class.chip-active]="!editMode() && selected() === c.name"
                [class.chip-edit]="editMode()"
                [attr.aria-pressed]="editMode() ? null : selected() === c.name"
                [attr.aria-label]="editMode() ? 'Editar ' + c.name : null"
                (click)="editMode() ? editCategory.emit({ category: c, kind: kind() === 'gasto' ? 'gastos' : 'ingresos' }) : choose(c.name)"
              >
                <app-icon [name]="c.icon" [size]="18" />
                {{ c.name }}
                @if (editMode()) {
                  <app-icon name="pencil" [size]="13" />
                }
              </button>
            }
            <button
              type="button"
              class="chip"
              [class.chip-active]="isCreate()"
              [attr.aria-pressed]="isCreate()"
              [disabled]="editMode()"
              (click)="choose(createKey)"
            >
              <app-icon name="plus" [size]="18" />
              Nueva
            </button>
          </div>

          @if (isCreate()) {
            <div class="card create-fields">
              <label class="field">
                <span class="field-label">Nombre</span>
                <input
                  #nameInput
                  type="text"
                  [(ngModel)]="customName"
                  maxlength="24"
                  [placeholder]="kind() === 'gasto' ? '¿En qué lo gastaste?' : '¿De dónde viene?'"
                />
              </label>

              <div class="icon-picker">
                <span class="field-label">Ícono</span>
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

          <div class="card amount-card">
            <span class="card-title">Monto</span>
            <div class="amount-display" aria-live="polite">
              <span class="amount-currency">$</span>
              <span class="amount-value">{{ value() || '0' }}</span>
            </div>
          </div>

          <app-numpad (key)="handleKey($event)" />

          <label class="field">
            <span class="field-label">Fecha</span>
            <input type="date" [ngModel]="date()" (ngModelChange)="date.set($event || today)" [max]="today" />
          </label>

          <label class="check-row">
            <input type="checkbox" [(ngModel)]="recurring" />
            <span>Repetir cada mes</span>
          </label>

          @if (error()) {
            <p class="modal-error">{{ error() }}</p>
          }
        </div>
      </div>

      <div class="screen-foot">
        <div class="screen-col screen-actions">
          <button type="button" class="btn btn-cancel" (click)="close.emit()">Cancelar</button>
          <button type="button" class="btn btn-confirm" (click)="submit()" [disabled]="!canSubmit()">
            {{ saving() ? 'Guardando…' : isCreate() ? 'Crear y registrar' : 'Registrar' }}
          </button>
        </div>
      </div>

      @if (saving()) {
        <app-loading-overlay />
      }
    </div>
  `,
})
export class NewMovement {
  readonly customExpense = input<Category[]>([]);
  readonly customIncome = input<Category[]>([]);
  // Outputs (callbacks onClose / onToast en React)
  readonly close = output<void>();
  readonly toast = output<{ type: 'success' | 'error'; message: string }>();
  // Pide a App abrir el editor de categorías (se muestra encima de esta pantalla)
  readonly editCategory = output<{ category: Category; kind: 'gastos' | 'ingresos' }>();

  // En vez de recibir addItem / addCategoryWithItem por props, inyecta los servicios
  private readonly expensesService = inject(ExpensesService);
  private readonly incomesService = inject(IncomesService);
  private readonly categoriesService = inject(CategoriesService);
  private readonly recurringService = inject(RecurringService);

  protected readonly createKey = CREATE_SENTINEL;
  protected readonly icons = CUSTOM_ICONS;
  protected readonly today = todayStr();

  // Estado del formulario: signals (useState). ngModel con signals = binding de dos vías.
  protected readonly kind = signal<'gasto' | 'ingreso'>('gasto');
  protected readonly selected = signal<string | null>(null);
  protected readonly editMode = signal(false);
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

  protected readonly title = computed(() => (this.kind() === 'gasto' ? 'Nuevo gasto' : 'Nuevo ingreso'));
  protected readonly fixed = computed(() => (this.kind() === 'gasto' ? CATEGORIES : INCOME_CATEGORIES));
  protected readonly customs = computed(() => (this.kind() === 'gasto' ? this.customExpense() : this.customIncome()));
  protected readonly isCreate = computed(() => this.selected() === CREATE_SENTINEL);

  // Si la categoría elegida desaparece (renombrada o eliminada en el editor), deja de contar
  private readonly validSelected = computed(() => {
    const s = this.selected();
    if (!s || s === CREATE_SENTINEL) return null;
    return this.fixed().some((c) => c.id === s) || this.customs().some((c) => c.name === s) ? s : null;
  });

  private readonly amount = computed(() => parseFloat(this.value()) || 0);
  private readonly finalCategory = computed(() => (this.isCreate() ? this.customName().trim() : this.validSelected() ?? ''));
  protected readonly isDuplicate = computed(
    () =>
      this.isCreate() &&
      this.customs().some((c) => c.name.toLowerCase() === this.finalCategory().toLowerCase()),
  );
  protected readonly canSubmit = computed(
    () => this.amount() > 0 && this.finalCategory() !== '' && !this.isDuplicate() && !this.saving(),
  );

  protected setKind(k: 'gasto' | 'ingreso'): void {
    if (k === this.kind()) return;
    this.kind.set(k);
    this.selected.set(null); // las categorías cambian con el tipo
    this.editMode.set(false);
    this.error.set(null);
  }

  protected choose(c: string): void {
    this.selected.set(c);
    this.error.set(null);
  }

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
    const isGasto = this.kind() === 'gasto';
    const isCreate = this.isCreate();
    this.saving.set(true);
    this.error.set(null);

    let failed = false;
    const write = (
      isCreate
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
        await this.recurringService.addRecurring({ kind: this.kind(), category, amount, date });
      } catch (err) {
        console.error(err);
      }
    }

    this.close.emit();
    this.toast.emit({
      type: 'success',
      message: isCreate ? 'Categoría creada ✓' : `${this.kind() === 'ingreso' ? 'Ingreso' : 'Gasto'} guardado ✓`,
    });
  }
}
