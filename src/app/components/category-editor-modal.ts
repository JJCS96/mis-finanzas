import { Component, ElementRef, OnInit, computed, effect, inject, input, output, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { Category } from '../models';
import { CATEGORIES, INCOME_CATEGORIES } from '../utils/categories';
import { BudgetService } from '../services/budget.service';
import { CategoriesService } from '../services/categories.service';
import { ExpensesService } from '../services/expenses.service';
import { IncomesService } from '../services/incomes.service';
import { CUSTOM_ICONS, Icon } from './icon';

@Component({
  selector: 'app-category-editor-modal',
  imports: [FormsModule, Icon],
  template: `
    <div class="modal-overlay" (click)="close.emit()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-head">
          <span class="cat-icon">
            @if (step() === 'delete') {
              <app-icon name="trash" [size]="20" />
            } @else {
              <app-icon name="pencil" [size]="20" />
            }
          </span>
          <span class="modal-title">{{ step() === 'delete' ? 'Eliminar categoría' : 'Editar categoría' }}</span>
        </div>

        <div class="modal-scroll">
          @if (step() === 'edit') {
            <div class="create-fields">
              <label class="field">
                <span class="field-label">Nombre</span>
                <input #nameInput type="text" [(ngModel)]="name" maxlength="24" />
              </label>

              <div class="icon-picker">
                <span class="field-label">Ícono</span>
                <div class="icon-picker-grid">
                  @for (ic of icons; track ic) {
                    <button type="button" class="icon-option" [class.icon-option-selected]="ic === selectedIcon()"
                      (click)="selectedIcon.set(ic)" [attr.aria-label]="'Ícono ' + ic" [attr.aria-pressed]="ic === selectedIcon()">
                      <app-icon [name]="ic" [size]="22" />
                    </button>
                  }
                </div>
              </div>

              @if (isDuplicate()) {
                <p class="modal-error">Esa categoría ya existe.</p>
              }
              @if (error()) {
                <p class="modal-error">{{ error() }}</p>
              }
            </div>
          } @else {
            <div class="delete-warning">
              @if (itemCount() > 0) {
                <p>
                  Esta categoría tiene <strong>{{ itemCount() }}</strong>
                  {{ itemCount() === 1 ? itemLabel() : itemLabel() + 's' }} registrado{{ itemCount() === 1 ? '' : 's' }}.
                </p>
                <p>Se eliminará solo como opción para nuevos gastos. Los gastos existentes se conservan tal cual en tu historial.</p>
              } @else {
                <p>No hay gastos registrados con esta categoría.</p>
              }
              @if (error()) {
                <p class="modal-error">{{ error() }}</p>
              }
            </div>
          }
        </div>

        @if (step() === 'edit') {
          <div class="editor-divider"></div>
          <button type="button" class="btn btn-danger editor-delete-btn" (click)="step.set('delete')">Eliminar categoría</button>
          <div class="modal-actions">
            <button type="button" class="btn btn-cancel" (click)="close.emit()">Cancelar</button>
            <button type="button" class="btn btn-confirm" (click)="save()" [disabled]="finalName() === '' || isDuplicate() || saving()">
              {{ saving() ? 'Guardando…' : 'Guardar cambios' }}
            </button>
          </div>
        } @else {
          <div class="modal-actions">
            <button type="button" class="btn btn-cancel" (click)="step.set('edit')">Volver</button>
            <button type="button" class="btn btn-danger" (click)="remove()" [disabled]="saving()">{{ saving() ? 'Eliminando…' : 'Eliminar categoría' }}</button>
          </div>
        }
      </div>
    </div>
  `,
})
export class CategoryEditorModal implements OnInit {
  readonly category = input.required<Category>();
  readonly kind = input.required<'gastos' | 'ingresos'>();
  readonly close = output<void>();
  readonly saved = output<void>();
  readonly deleted = output<void>();

  private readonly expensesService = inject(ExpensesService);
  private readonly incomesService = inject(IncomesService);
  private readonly categoriesService = inject(CategoriesService);
  private readonly budgetService = inject(BudgetService);

  protected readonly icons = CUSTOM_ICONS;
  protected readonly step = signal<'edit' | 'delete'>('edit');
  protected readonly name = signal('');
  protected readonly selectedIcon = signal('otros');
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  private readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('nameInput');

  constructor() {
    effect(() => this.nameInput()?.nativeElement.focus());
  }

  ngOnInit(): void {
    this.name.set(this.category().name);
    this.selectedIcon.set(CUSTOM_ICONS.includes(this.category().icon) ? this.category().icon : 'otros');
  }

  private readonly isIncome = computed(() => this.kind() === 'ingresos');
  private readonly store = computed(() =>
    this.isIncome() ? this.categoriesService.incomes : this.categoriesService.expenses,
  );
  protected readonly itemLabel = computed(() => (this.isIncome() ? 'ingreso' : 'gasto'));

  // Movimientos de esta categoría (para el aviso y para renombrarlos)
  private readonly items = computed(() => {
    const list = (this.isIncome() ? this.incomesService.incomes() : this.expensesService.expenses()) || [];
    return list.filter((i) => i.category === this.category().name);
  });
  protected readonly itemCount = computed(() => this.items().length);

  protected readonly finalName = computed(() => this.name().trim());
  protected readonly isDuplicate = computed(() => {
    const n = this.finalName().toLowerCase();
    if (n === this.category().name.toLowerCase()) return false;
    const fixed = this.isIncome() ? INCOME_CATEGORIES : CATEGORIES;
    return (
      fixed.some((c) => c.id.toLowerCase() === n) ||
      this.store().categories().some((c) => c.id !== this.category().id && c.name.toLowerCase() === n)
    );
  });

  protected async save(): Promise<void> {
    if (this.finalName() === '' || this.isDuplicate() || this.saving()) return;
    this.saving.set(true);
    this.error.set(null);
    try {
      const cat = this.category();
      const newName = this.finalName();
      const ids = this.items().map((i) => i.id);
      await this.store().editCategory(cat.id, cat.name, { name: newName, icon: this.selectedIcon() }, ids);
      // En gastos, si el presupuesto es por categoría, el monto sigue a la categoría renombrada
      const budget = this.budgetService.budget();
      if (!this.isIncome() && budget?.mode === 'category' && budget.categories?.[cat.name] != null) {
        const newCats = { ...budget.categories };
        newCats[newName] = newCats[cat.name];
        delete newCats[cat.name];
        await this.budgetService.saveBudget({ ...budget, categories: newCats });
      }
      this.saved.emit();
    } catch (err) {
      console.error(err);
      this.error.set('No se pudo guardar. Revisa tu conexión o los permisos.');
      this.saving.set(false);
    }
  }

  protected async remove(): Promise<void> {
    if (this.saving()) return;
    this.saving.set(true);
    this.error.set(null);
    try {
      await this.store().deleteCategory(this.category().id);
      this.deleted.emit();
    } catch (err) {
      console.error(err);
      this.error.set('No se pudo eliminar. Revisa tu conexión o los permisos.');
      this.saving.set(false);
    }
  }
}
