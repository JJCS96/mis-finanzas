import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { Category, Recurring } from '../models';
import { CATEGORIES, INCOME_CATEGORIES, resolveCategoryIcon, resolveCategoryLabel } from '../utils/categories';
import { toText } from '../utils/forms';
import { formatMoney } from '../utils/money';
import { RecurringService } from '../services/recurring.service';
import { Icon } from './icon';

@Component({
  selector: 'app-recurring-modal',
  imports: [FormsModule, Icon],
  template: `
    <div class="modal-overlay" (click)="close.emit()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-head">
          <span class="cat-icon"><app-icon name="repeat" [size]="18" /></span>
          <span class="modal-title">Movimientos fijos</span>
        </div>

        <div class="modal-scroll">
          <p class="recurring-hint">
            Se generan automáticamente cada mes el día indicado. Para crear uno, marca «Repetir cada mes»
            al registrar un gasto o ingreso.
          </p>

          @if (sorted().length === 0) {
            <p class="card-empty">No tienes recurrencias todavía.</p>
          } @else {
            <ul class="recurring-list">
              @for (item of sorted(); track item.id) {
                <li class="recurring-item">
                  @if (item.id === editingId()) {
                    <div class="recurring-edit">
                      <label class="field">
                        <span class="field-label">Categoría</span>
                        <select [ngModel]="editCategory()" (ngModelChange)="editCategory.set($event)">
                          @for (o of optionsFor(item); track o.id) {
                            <option [value]="o.id">{{ o.label }}</option>
                          }
                        </select>
                      </label>
                      <div class="recurring-edit-grid">
                        <label class="field">
                          <span class="field-label">Monto</span>
                          <input type="number" inputmode="decimal" min="0" step="0.01"
                            [ngModel]="editAmount()" (ngModelChange)="editAmount.set(text($event))" />
                        </label>
                        <label class="field">
                          <span class="field-label">Día</span>
                          <input type="number" inputmode="numeric" min="1" max="31"
                            [ngModel]="editDay()" (ngModelChange)="editDay.set(text($event))" />
                        </label>
                      </div>
                      <div class="recurring-edit-actions">
                        <button type="button" class="btn btn-cancel" (click)="editingId.set(null)">Cancelar</button>
                        <button type="button" class="btn btn-confirm" (click)="saveEdit(item)" [disabled]="!editValid()">Guardar</button>
                      </div>
                    </div>
                  } @else {
                    <span class="row-cat-icon recurring-kind" [class.recurring-kind-ingreso]="item.kind === 'ingreso'">
                      <app-icon [name]="iconFor(item)" [size]="20" />
                    </span>
                    <div class="recurring-meta">
                      <span class="row-cat">{{ labelFor(item) }}</span>
                      <span class="recurring-day">Día {{ item.dayOfMonth || '—' }} · {{ item.kind === 'ingreso' ? 'Ingreso' : 'Gasto' }}</span>
                    </div>
                    <span [class]="'recurring-amount recurring-amount-' + item.kind">{{ money(+item.amount || 0) }}</span>
                    <button type="button" class="icon-btn" (click)="startEdit(item)" [attr.aria-label]="'Editar ' + labelFor(item)">
                      <app-icon name="pencil" [size]="18" />
                    </button>
                    <button type="button" class="icon-btn icon-btn-danger" (click)="remove(item.id)" [attr.aria-label]="'Eliminar ' + labelFor(item)">
                      <app-icon name="trash" [size]="18" />
                    </button>
                  }
                </li>
              }
            </ul>
          }
        </div>

        <div class="modal-actions">
          <button type="button" class="btn btn-confirm" (click)="close.emit()">Cerrar</button>
        </div>
      </div>
    </div>
  `,
})
export class RecurringModal {
  readonly expenseCustom = input<Category[]>([]);
  readonly incomeCustom = input<Category[]>([]);
  readonly close = output<void>();

  private readonly service = inject(RecurringService);
  protected readonly money = formatMoney;
  protected readonly text = toText;

  protected readonly editingId = signal<string | null>(null);
  protected readonly editAmount = signal('');
  protected readonly editCategory = signal('');
  protected readonly editDay = signal('');

  // Gastos primero y luego ingresos; dentro de cada tipo, por día del mes
  protected readonly sorted = computed(() =>
    [...(this.service.recurring() ?? [])].sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === 'gasto' ? -1 : 1;
      return (a.dayOfMonth || 0) - (b.dayOfMonth || 0);
    }),
  );

  protected readonly editValid = computed(() => {
    const amount = Number(this.editAmount());
    const day = Number(this.editDay());
    return !!this.editAmount() && amount > 0 && this.editCategory() !== '' && !!this.editDay() && day >= 1 && day <= 31;
  });

  private fixed(item: Recurring) {
    return item.kind === 'ingreso' ? INCOME_CATEGORIES : CATEGORIES;
  }
  private custom(item: Recurring): Category[] {
    return item.kind === 'ingreso' ? this.incomeCustom() : this.expenseCustom();
  }
  protected optionsFor(item: Recurring) {
    return [
      ...this.fixed(item).map((c) => ({ id: c.id, label: c.label })),
      ...this.custom(item).map((c) => ({ id: c.name, label: c.name })),
    ];
  }
  protected labelFor(item: Recurring): string {
    return resolveCategoryLabel(item.category, this.fixed(item));
  }
  protected iconFor(item: Recurring): string {
    return resolveCategoryIcon(item.category, this.custom(item), this.fixed(item)) || 'otros';
  }

  protected startEdit(item: Recurring): void {
    this.editingId.set(item.id);
    this.editAmount.set(String(item.amount ?? ''));
    this.editCategory.set(item.category || '');
    this.editDay.set(String(item.dayOfMonth ?? ''));
  }

  protected async saveEdit(item: Recurring): Promise<void> {
    if (!this.editValid()) return;
    await this.service.editRecurring(item.id, {
      amount: Number(this.editAmount()),
      category: this.editCategory(),
      dayOfMonth: Number(this.editDay()),
    });
    this.editingId.set(null);
  }

  protected remove(id: string): void {
    this.service.removeRecurring(id).catch((err) => console.error(err));
  }
}
