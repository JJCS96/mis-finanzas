# Mis Finanzas — instrucciones para Claude

## Sobre mí
- Respóndeme siempre en español.
- Estoy aprendiendo Angular. Sé algo de React. Explica brevemente el *por qué* de cada cambio
  y compáralo con cómo se hacía en React cuando ayude.
- Comentarios del código en español y cortos.
- Antes de un cambio grande, dime en 2–3 líneas qué vas a hacer.
- No agregues dependencias sin preguntarme.
- No avances al siguiente paso de la migración hasta que yo te lo pida.

## Proyecto
App personal de finanzas estilo "recibo térmico". Hoy está en React + Vite + Firebase
(Auth con Google, Firestore, Hosting, PWA). La estamos migrando a Angular paso a paso.

## Reglas de la migración
- Rama: `migracion-angular`. La app Angular vive en la carpeta `angular/`.
  La app React de la raíz NO se toca hasta el último paso; debe seguir funcionando.
- Diseño: ya NO hay que mantener `global.css` igual que React. El rediseño tiene modo claro
  "Claro y limpio" y modo oscuro "Nocturno": misma estructura, distinta paleta. Las variables
  viven en `angular/src/styles/tokens.css` (se carga antes de `global.css`); `global.css`
  mantiene alias de las variables viejas. Fuentes: Inter (`--font-body`) y Space Grotesk
  (`--font-num`, para montos).
- Íconos: portar `src/components/icons.jsx` a un componente Angular reutilizable.
- Datos: el modelo de Firestore NO cambia (`users/{uid}/expenses`, `incomes`, `categories`,
  `incomeCategories`, `recurring`, `budget/current`). Las reglas e índices tampoco.
- Angular moderno: componentes standalone, signals (`signal`, `computed`, `effect`),
  `@if` / `@for` en plantillas, `inject()`. Sin NgModules.
- Firebase: usar el SDK modular de Firebase directo en servicios (sin AngularFire).
- Equivalencias: cada hook (`useExpenses`, `useBudget`…) → un servicio con signals;
  cada componente `.jsx` → un componente Angular con el mismo nombre en kebab-case.
- Configuración de Firebase en `src/environments/` (con un archivo de ejemplo versionado
  y el real en .gitignore, igual que hoy pasa con `.env`).
- Al terminar cada paso: `npm run build` dentro de `angular/` sin errores y un commit
  con un mensaje claro. Al final, un resumen de qué aprendí de Angular en ese paso.

## Plan de la migración
1. Base: proyecto Angular, estilos, íconos, servicios de Firebase/Auth/tema, splash, login y cabecera.
2. Inicio: servicios de datos + BalanceCard, BudgetSummary, DailyMovements, DailyTicket.
3. Registrar: flujo "Nuevo movimiento", CategoryGrid, ExpenseModal (teclado), Toast, LoadingOverlay.
4. Historial: HistoryAccordion y HistoryFilters.
5. Resto: AnalyticsPanel, RecurringModal, BudgetModal, CategoryEditorModal, SignOutModal, Deshacer.
6. Reemplazo: PWA, firebase.json, CI, README; mover Angular a la raíz, borrar React y abrir PR.
