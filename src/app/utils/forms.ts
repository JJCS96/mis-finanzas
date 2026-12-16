// Un <input type="number"> con ngModel entrega number | null; en estos formularios se guarda como texto (igual que en React)
export function toText(value: unknown): string {
  return value == null ? '' : String(value);
}
