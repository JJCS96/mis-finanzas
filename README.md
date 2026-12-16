# Mis Finanzas 💸

Web app de registro personal de finanzas: gastos e ingresos, presupuesto mensual y balance. Angular + Firebase (Auth con Google, Firestore y Hosting). PWA instalable en el teléfono, con modo claro («Claro y limpio») y oscuro («Nocturno»).

## Funcionalidades

- **Gastos e ingresos** con teclado numérico propio, categorías fijas y categorías personalizadas con ícono.
- **Balance del mes**: ingresos frente a gastos y balance neto.
- **Presupuesto mensual**: un límite general o por categoría, con barra de progreso y avisos al 90 % y al 100 %.
- **Movimientos recurrentes** (suscripciones, sueldo…): se generan solos cada mes en el día indicado, incluidos los meses en que no abriste la app, y sin duplicarse aunque la uses en varios dispositivos.
- **Historial** agrupado por día, con búsqueda y filtros por tipo, categoría, rango de fechas y rango de montos.
- **Análisis** de gastos por categoría.
- **Deshacer** al eliminar un movimiento, **modo oscuro** y sincronización en tiempo real entre dispositivos.

## Capturas

| Inicio (claro) | Inicio (oscuro) | Registrar | Historial |
| :---: | :---: | :---: | :---: |
| <img src="docs/capturas/inicio-claro.png" alt="Pantalla de inicio en modo claro con balance, presupuesto y movimientos del día" width="220"> | <img src="docs/capturas/inicio-oscuro.png" alt="Pantalla de inicio en modo oscuro Nocturno con balance y presupuesto" width="220"> | <img src="docs/capturas/registrar.png" alt="Pantalla para registrar un movimiento con categorías, monto y teclado numérico" width="220"> | <img src="docs/capturas/historial.png" alt="Historial de movimientos con búsqueda, filtros y tarjetas por día" width="220"> |

<p align="center">
  <img src="docs/capturas/login.png" alt="Pantalla de inicio de sesión con Google" width="220">
</p>

## Stack

- **Angular 22** (componentes standalone, signals, `@if` / `@for`, sin NgModules ni router)
- **Firebase** con el SDK modular directo (sin AngularFire): Auth (Google Sign-In), Firestore y Hosting
- **PWA**: `@angular/service-worker` (`ngsw-worker.js`) + `manifest.webmanifest`, instalable desde el navegador móvil
- **CSS plano**: variables de diseño en `src/styles/tokens.css` y estilos en `src/styles/global.css`

## Ejecutar en local

```bash
npm install
cp src/environments/environment.example.ts src/environments/environment.ts   # y completa tus valores (paso 2)
npm start
```

Abre `http://localhost:4200`. Sin credenciales configuradas la app no podrá autenticarse; completa los pasos 1 y 2.

| Comando | Qué hace |
| --- | --- |
| `npm start` | Servidor de desarrollo con recarga automática |
| `npm run build` | Build de producción en `dist/mis-finanzas/browser` |
| `npm run watch` | Build de desarrollo que se recompila al guardar |
| `npm test` | Pruebas (hoy el proyecto no tiene ninguna) |

## 1. Crear el proyecto en Firebase Console

1. Entra a <https://console.firebase.google.com> → **Añadir proyecto** (dale un nombre, p. ej. `mis-gastos`). Puedes desactivar Google Analytics.
2. **Authentication** → *Get started* → **Sign-in method** → activa **Google** → guarda.
3. **Firestore Database** → *Create database* → elige modo **Producción** (el modo de prueba caduca a los 30 días) y la región más cercana (p. ej. `us-central1`).
4. **Hosting** → *Get started* (puedes hacerlo al final, no es obligatorio ahora).
5. **Configuración del proyecto** (icono ⚙️) → **Tus apps** → **Web** (`</>`) → regístrate como `mis-gastos` → copia el bloque de configuración del SDK.

## 2. Poner las credenciales (environment.ts)

Copia `src/environments/environment.example.ts` a `src/environments/environment.ts` y pega los valores del bloque de configuración que copiaste:

```bash
cp src/environments/environment.example.ts src/environments/environment.ts
```

```ts
export const environment = {
  firebase: {
    apiKey: 'AIza...',
    authDomain: 'mis-gastos.firebaseapp.com',
    projectId: 'mis-gastos',
    storageBucket: 'mis-gastos.appspot.com',
    messagingSenderId: '123456789',
    appId: '1:123456789:web:abc123',
  },
};
```

> `environment.ts` está en `.gitignore`: nunca se sube al repo. En GitHub Actions se genera con los *secrets* `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_PROJECT_ID`, `FIREBASE_STORAGE_BUCKET`, `FIREBASE_MESSAGING_SENDER_ID` y `FIREBASE_APP_ID`.

## 3. Reglas de seguridad de Firestore

Las reglas están en [`firestore.rules`](firestore.rules):

- Cada usuario solo puede leer y escribir sus propios documentos (`users/{uid}/**`).
- **Gastos e ingresos**: `amount` numérico y no negativo, `category` de texto y `date` con formato `YYYY-MM-DD`.
- **Categorías**: `name` e `icon` de texto.
- **Recurrentes**: `kind` (`gasto` o `ingreso`), `amount` positivo, `dayOfMonth` entre 1 y 31 y `lastGenerated` con formato `YYYY-MM`.

Se publican con `firebase deploy --only firestore:rules` (los índices están en `firestore.indexes.json`).

## 4. Desplegar

Primera vez:

```bash
npm install -g firebase-tools
firebase login
firebase init   # selecciona Hosting + Firestore (usa los archivos ya creados)
firebase use --add   # enlaza tu proyecto de Firebase
```

Después, cada deploy:

```bash
npm run build
firebase deploy
```

`firebase.json` publica `dist/mis-finanzas/browser` y deja los archivos del service worker sin caché para que las actualizaciones lleguen. La app queda en `https://tu-proyecto.web.app`. Ábrela en el móvil y usa *Añadir a pantalla de inicio* para instalarla como PWA.

> **Nota:** la versión anterior (React) registraba un service worker en `/sw.js`. Por eso `public/sw.js` es un *kill switch*: si un dispositivo aún lo tiene, el archivo se desregistra solo y borra los cachés viejos para que cargue la app nueva. Puedes eliminarlo cuando ya nadie use la versión React.

## Modelo de datos

Colecciones por usuario:

| Colección | Contenido |
| --- | --- |
| `users/{uid}/expenses/{id}` | Gastos |
| `users/{uid}/incomes/{id}` | Ingresos |
| `users/{uid}/categories/{id}` | Categorías personalizadas de gastos (`name`, `icon`) |
| `users/{uid}/incomeCategories/{id}` | Categorías personalizadas de ingresos |
| `users/{uid}/recurring/{id}` | Movimientos recurrentes (`kind`, `amount`, `category`, `dayOfMonth`, `lastGenerated`) |
| `users/{uid}/budget/current` | Presupuesto: modo `general` (un límite) o `category` (límite por categoría) |

Campos de un gasto o ingreso:

| Campo | Tipo | Ejemplo |
| --- | --- | --- |
| `amount` | number | `5.00` |
| `category` | string | `comida`, o el nombre de una categoría personalizada |
| `date` | string `YYYY-MM-DD` | `2026-08-16` |
| `createdAt` | timestamp | server timestamp |
| `recurringId`, `recurringMonth` | string (opcional) | Solo en movimientos generados por un recurrente |

Los movimientos generados por un recurrente usan el id `rec-{idRecurrente}-{YYYY-MM}`. Así, si dos dispositivos intentan generarlo a la vez, la transacción encuentra el documento y no lo duplica.

## Estructura

```
mis-finanzas/
├─ firebase.json / firestore.rules / firestore.indexes.json
├─ angular.json / ngsw-config.json / package.json / tsconfig*.json
├─ public/                  # íconos, manifest.webmanifest y sw.js (kill switch)
├─ docs/capturas/
└─ src/
   ├─ index.html / main.ts
   ├─ environments/         # environment.example.ts (versionado) y environment.ts (local)
   ├─ styles/               # tokens.css (colores, radios y fuentes) y global.css
   └─ app/
      ├─ app.ts / app.html  # raíz: vista actual (signal), flujos y modales
      ├─ models.ts / version.ts
      ├─ services/          # firebase, expenses, incomes, categories, budget, recurring, theme, today
      ├─ components/        # balance-card, budget-summary, daily-movements, movement-row,
      │                     # new-movement, history-filters, history-list, analytics-panel,
      │                     # modales, login-screen, icon…
      └─ utils/             # fechas, dinero, categorías y cálculo de recurrentes
```

## Autor

Jhonier Corozo Silva ([@JJCS96](https://github.com/JJCS96))
