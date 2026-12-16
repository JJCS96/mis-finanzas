import { Component, ElementRef, OnInit, computed, effect, inject, input, output, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { Budget, Category } from '../models';
import { CATEGORIES } from '../utils/categories';
import { toText } from '../utils/forms';
import { BudgetService } from '../services/budget.service';
import { Icon } from './icon';

@Component({
  selector: 'app-budget-modal',
  imports: [FormsModule, Icon],
  template: `
    <div class="modal-overlay" (click)="close.emit()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-head">
          <span class="cat-icon"><app-icon name="pencil" [size]="20" /></span>
          <span class="modal-title">Presupuesto del mes</span>
        </div>

        <div class="modal-scroll">
          <div class="seg budget-modes" role="group" aria-label="Tipo de presupuesto">
            <button type="button" class="seg-btn" [class.active]="mode() === 'general'" [attr.aria-pressed]="mode() === 'general'" (click)="mode.set('general')">General</button>
            <button type="button" class="seg-btn" [class.active]="mode() === 'category'" [attr.aria-pressed]="mode() === 'category'" (click)="mode.set('category')">Por categoría</button>
          </div>

          @if (mode() === 'general') {
            <label class="field">
              <span class="field-label">Monto máximo</span>
              <input #generalInput type="number" inputmode="decimal" min="0" step="0.01" placeholder="0.00"
                [ngModel]="general()" (ngModelChange)="general.set(text($event))" />
            </label>
          } @else {
            <div class="budget-cats">
              @for (r of rows(); track r.key) {
                <label class="budget-cat-row">
                  <span class="row-cat-icon"><app-icon [name]="r.icon" [size]="18" /></span>
                  <span class="row-cat">{{ r.label }}</span>
                  <input type="number" inputmode="decimal" min="0" step="0.01" placeholder="$0"
                    [ngModel]="amounts()[r.key] || ''" (ngModelChange)="setAmount(r.key, $event)" />
                </label>
              }
            </div>
          }

          <p class="budget-hint">El monto configurado se mantiene mes a mes; el gasto del mes se recalcula solo.</p>

          @if (error()) {
            <p class="modal-error">{{ error() }}</p>
          }
        </div>

        <div class="modal-actions">
          <button type="button" class="btn btn-cancel" (click)="close.emit()">Cancelar</button>
          <button type="button" class="btn btn-confirm" (click)="save()" [disabled]="saving()">{{ saving() ? 'Guardando…' : 'Guardar' }}</button>
        </div>
      </div>
    </div>
  `,
})
export class BudgetModal implements OnInit {
  readonly budget = input<Budget | null>(null);
  readonly customCategories = input<Category[]>([]);
  readonly close = output<void>();
  readonly saved = output<void>();

  private readonly budgetService = inject(BudgetService);
  protected readonly text = toText;

  protected readonly mode = signal<'general' | 'category'>('general');
  protected readonly general = signal('');
  protected readonly amounts = signal<Record<string, string>>({});
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  private readonly generalInput = viewChild<ElementRef<HTMLInputElement>>('generalInput');

  protected readonly rows = computed(() => [
    ...CATEGORIES.map((c) => ({ key: c.id, icon: c.id, label: c.label })),
    ...this.customCategories().map((c) => ({ key: c.name, icon: c.icon, label: c.name })),
  ]);

  constructor() {
    effect(() => this.generalInput()?.nativeElement.focus()); // autoFocus
  }

  // Los inputs ya tienen valor en ngOnInit (en el constructor aún no)
  ngOnInit(): void {
    const b = this.budget();
    this.mode.set(b?.mode || 'general');
    this.general.set(b?.general != null ? String(b.general) : '');
    const init: Record<string, string> = {};
    for (const r of this.rows()) {
      init[r.key] = b?.categories?.[r.key] != null ? String(b.categories[r.key]) : '';
    }
    this.amounts.set(init);
  }

  protected setAmount(key: string, value: unknown): void {
    this.amounts.update((prev) => ({ ...prev, [key]: toText(value) }));
  }

  protected async save(): Promise<void> {
    if (this.saving()) return;
    const generalNum = parseFloat(this.general()) || 0;
    const cats: Record<string, number> = {};
    for (const [k, v] of Object.entries(this.amounts())) {
      const n = parseFloat(v) || 0;
      if (n > 0) cats[k] = n;
    }
    if (this.mode() === 'general' && generalNum <= 0) {
      this.error.set('Ingresa un monto máximo para el mes.');
      return;
    }
    if (this.mode() === 'category' && Object.keys(cats).length === 0) {
      this.error.set('Define al menos un monto para alguna categoría.');
      return;
    }
    this.saving.set(true);
    this.error.set(null);
    try {
      await this.budgetService.saveBudget({ mode: this.mode(), general: generalNum, categories: cats });
      this.saved.emit();
    } catch (err) {
      console.error(err);
      this.error.set('No se pudo guardar. Revisa tu conexión o los permisos.');
      this.saving.set(false);
    }
  }
}
