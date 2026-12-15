import { Component, input, output } from '@angular/core';
import type { Category, FixedCategory } from '../models';
import { CATEGORIES } from '../utils/categories';
import { Icon } from './icon';

@Component({
  selector: 'app-category-grid',
  imports: [Icon],
  template: `
    <div class="cat-grid">
      @for (c of fixedCategories(); track c.id) {
        <button class="cat-cell" (click)="select.emit(c.id)" [attr.aria-label]="'Registrar gasto de ' + c.label">
          <span class="cat-icon"><app-icon [name]="c.id" [size]="24" /></span>
          <span class="cat-label">{{ c.label }}</span>
        </button>
      }
      @for (c of customCategories(); track c.id) {
        <div class="cat-cell-wrap">
          <button class="cat-cell cat-custom" (click)="select.emit(c.name)" [attr.aria-label]="'Registrar gasto de ' + c.name">
            <span class="cat-icon"><app-icon [name]="c.icon" [size]="24" /></span>
            <span class="cat-label">{{ c.name }}</span>
          </button>
          @if (editable()) {
            <button
              type="button"
              class="cat-edit"
              (click)="$event.stopPropagation(); edit.emit(c)"
              [attr.aria-label]="'Editar ' + c.name"
            >
              <app-icon name="pencil" [size]="13" />
            </button>
          }
        </div>
      }
      <button class="cat-cell cat-add" (click)="custom.emit()" aria-label="Crear categoría personalizada">
        <span class="cat-icon"><app-icon name="plus" [size]="24" /></span>
        <span class="cat-label">Nueva</span>
      </button>
    </div>
  `,
})
export class CategoryGrid {
  readonly fixedCategories = input<FixedCategory[]>(CATEGORIES);
  readonly customCategories = input<Category[]>([]);
  // En React, el lápiz aparecía si se pasaba onEdit; aquí es un input explícito
  readonly editable = input(false);
  readonly select = output<string>();
  readonly custom = output<void>();
  readonly edit = output<Category>();
}
