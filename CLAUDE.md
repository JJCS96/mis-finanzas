# Mis Finanzas — instrucciones para Claude

## Sobre mí
- Respóndeme siempre en español.
- Estoy aprendiendo Angular. Sé algo de React. Explica brevemente el *por qué* de cada cambio
  y compáralo con cómo se hacía en React cuando ayude.
- Comentarios del código en español y cortos.
- Antes de un cambio grande, dime en 2–3 líneas qué vas a hacer.
- No agregues dependencias sin preguntarme.
- No hagas git commit ni git push a menos que yo lo pida.
- Modo aprendizaje: no avances a otra tarea hasta que yo te lo pida, y al final resume qué aprendí.

## Proyecto
App personal de finanzas en Angular + Firebase (Auth con Google, Firestore, Hosting, PWA).
Diseño con modo claro "Claro y limpio" y modo oscuro "Nocturno". Versión 2.0.0.
La migración desde React ya terminó: el código React vive solo en el historial de git.

## Estructura
- Raíz: `angular.json`, `package.json`, `firebase.json`, `firestore.rules`, `firestore.indexes.json`.
- `src/app/`: `app.ts` + `app.html` (raíz), `services/` (datos con signals), `components/`, `utils/`.
- `src/styles/tokens.css`: variables de diseño (colores, radios, fuentes) para claro y oscuro.
  `src/styles/global.css`: estilos que usan esas variables; no hay colores fijos.
- `src/environments/`: `environment.example.ts` versionado y `environment.ts` real en .gitignore.
- `public/`: íconos, manifest y `sw.js` (kill switch del service worker viejo de React).

## Reglas del proyecto
- Angular moderno: componentes standalone, signals (`signal`, `computed`, `effect`), `@if` / `@for`,
  `inject()`, `input()` / `output()`. Sin NgModules ni router (la vista actual es un signal).
- Firebase: SDK modular directo en servicios (sin AngularFire).
- Datos: el modelo de Firestore NO cambia (`users/{uid}/expenses`, `incomes`, `categories`,
  `incomeCategories`, `recurring`, `budget/current`). Las reglas e índices tampoco sin avisar.
- Diseño: usar solo variables de `tokens.css`; montos con `--font-num`, texto con `--font-body`.
  Elementos reales (button, a), `aria-label` en botones de solo ícono y áreas táctiles de 44px.
- Cada hook de React fue un servicio con signals; cada componente va en kebab-case.
- Al terminar un cambio: `npm run build` sin errores.
