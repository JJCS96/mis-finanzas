# Mis Finanzas 💸

Web app de registro personal de finanzas estilo **recibo térmico**: gastos e ingresos, presupuesto mensual y balance. React + Vite + Firebase (Auth con Google, Firestore y Hosting). PWA instalable en el teléfono.

## Stack

- **React + Vite**
- **Firebase**: Auth (Google Sign-In), Firestore, Hosting
- **PWA**: `manifest.webmanifest` + service worker → se puede instalar desde el navegador móvil

## Ejecutar en local

```bash
npm install
npm run dev
```

Abre `http://localhost:5173`. Sin credenciales configuradas la app no podrá autenticarse; completa el paso 1 y 2.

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

Las reglas están en `firestore.rules`. Cada usuario solo puede leer/escribir sus propios documentos (`users/{uid}/expenses/**`):

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
    match /users/{uid}/expenses/{expenseId} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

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

- `users/{uid}/expenses/{expenseId}`
- `users/{uid}/incomes/{incomeId}`
- `users/{uid}/categories/{categoryId}` y `users/{uid}/incomeCategories/{categoryId}`
- `users/{uid}/budget/current`

| Campo | Tipo | Ejemplo |
| --- | --- | --- |
| `amount` | number | `5.00` |
| `category` | string | `comida` (comida, transporte, ocio, compras, servicios, salud, otros) |
| `date` | string `YYYY-MM-DD` | `2026-08-16` |
| `createdAt` | timestamp | server timestamp |

## Estructura

```
mis-gastos/
├─ firebase.json / firestore.rules / firestore.indexes.json
├─ .env.example
├─ public/          # manifest.webmanifest, sw.js, icons/
└─ src/
   ├─ firebase.js           # init SDK + auth
   ├─ hooks/useExpenses.js  # onSnapshot en tiempo real + add/delete
   ├─ components/           # Login, CategoryGrid, ExpenseModal(teclado), DailyTicket, HistoryAccordion, icons
   └─ styles/global.css     # estética recibo térmico
```
