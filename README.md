# Mis Finanzas 💸

Web app de registro personal de finanzas estilo **recibo térmico**: gastos e ingresos, presupuesto mensual y balance. React + Vite + Firebase (Auth con Google, Firestore y Hosting). PWA instalable en el teléfono.

## Funcionalidades

- **Gastos e ingresos** con teclado numérico propio, categorías fijas y categorías personalizadas con ícono.
- **Balance del mes**: ingresos frente a gastos y balance neto.
- **Presupuesto mensual**: un límite general o por categoría, con barra de progreso y avisos al 90 % y al 100 %.
- **Movimientos recurrentes** (suscripciones, sueldo…): se generan solos cada mes en el día indicado, incluidos los meses en que no abriste la app, y sin duplicarse aunque la uses en varios dispositivos.
- **Historial** agrupado por día, con búsqueda y filtros por tipo, categoría, rango de fechas y rango de montos.
- **Análisis** de gastos por categoría.
- **Deshacer** al eliminar un movimiento, **modo oscuro** y sincronización en tiempo real entre dispositivos.

## Capturas

| Inicio y presupuesto | Registrar un movimiento | Balance actualizado |
| :---: | :---: | :---: |
| <img src="docs/capturas/inicio-presupuesto.png" alt="Pantalla principal con balance y presupuesto" width="280"> | <img src="docs/capturas/registrar-movimiento.png" alt="Teclado para registrar un ingreso" width="240"> | <img src="docs/capturas/balance-movil.png" alt="Balance y movimientos del día en el móvil" width="240"> |

<p align="center">
  <img src="docs/capturas/login.png" alt="Pantalla de inicio de sesión" width="640">
</p>

## Stack

- **React + Vite**
- **Firebase**: Auth (Google Sign-In), Firestore, Hosting
- **PWA**: `vite-plugin-pwa` (manifest + service worker) → se puede instalar desde el navegador móvil
- **ESLint** para la calidad del código

## Ejecutar en local

```bash
npm install
npm run dev
```

Abre `http://localhost:5173`. Sin credenciales configuradas la app no podrá autenticarse; completa los pasos 1 y 2.

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción en `dist/` |
| `npm run preview` | Sirve el build localmente |
| `npm run lint` | Revisa el código con ESLint |

## 1. Crear el proyecto en Firebase Console

1. Entra a <https://console.firebase.google.com> → **Añadir proyecto** (dale un nombre, p. ej. `mis-gastos`). Puedes desactivar Google Analytics.
2. **Authentication** → *Get started* → **Sign-in method** → activa **Google** → guarda.
3. **Firestore Database** → *Create database* → elige modo **Producción** (el modo de prueba caduca a los 30 días) y la región más cercana (p. ej. `us-central1`).
4. **Hosting** → *Get started* (puedes hacerlo al final, no es obligatorio ahora).
5. **Configuración del proyecto** (icono ⚙️) → **Tus apps** → **Web** (`</>`) → regístrate como `mis-gastos` → copia el bloque de configuración del SDK.

## 2. Poner las credenciales (.env)

Copia `.env.example` a `.env` y pega los valores del bloque de configuración que copiaste:

```bash
cp .env.example .env
```

```ini
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=mis-gastos.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=mis-gastos
VITE_FIREBASE_STORAGE_BUCKET=mis-gastos.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

> El `.env` está en `.gitignore`: nunca se sube al repo ni se hardcodea.

## 3. Reglas de seguridad de Firestore

Las reglas están en [`firestore.rules`](firestore.rules):

- Cada usuario solo puede leer y escribir sus propios documentos (`users/{uid}/**`).
- **Gastos e ingresos**: `amount` numérico y no negativo, `category` de texto y `date` con formato `YYYY-MM-DD`.
- **Categorías**: `name` e `icon` de texto.
- **Recurrentes**: `kind` (`gasto` o `ingreso`), `amount` positivo, `dayOfMonth` entre 1 y 31 y `lastGenerated` con formato `YYYY-MM`.

Se publican con `firebase deploy --only firestore:rules`.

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

La app queda en `https://tu-proyecto.web.app`. Ábrela en el móvil y usa *Añadir a pantalla de inicio* para instalarla como PWA.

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
mis-gastos/
├─ firebase.json / firestore.rules / firestore.indexes.json
├─ eslint.config.js / vite.config.js
├─ .env.example
├─ public/icons/            # íconos de la PWA
└─ src/
   ├─ firebase.js           # inicialización del SDK y login con Google
   ├─ App.jsx               # estado de la app, totales del mes y generación de recurrentes
   ├─ hooks/                # useExpenses, useIncomes, useCategories, useBudget,
   │                        # useRecurring, useTheme, useToday (fecha que cambia a medianoche)
   ├─ components/           # BalanceCard, BudgetSummary, ExpenseModal (teclado), HistoryAccordion,
   │                        # DailyTicket, AnalyticsPanel, RecurringModal, BudgetModal…
   ├─ utils/                # fechas, formato de dinero y cálculo de meses pendientes de recurrentes
   └─ styles/global.css     # estética recibo térmico
```

## Autor

Jhonier Corozo Silva ([@JJCS96](https://github.com/JJCS96))
