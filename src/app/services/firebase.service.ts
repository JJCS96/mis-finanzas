import { Injectable, signal } from '@angular/core';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  onAuthStateChanged,
  signOut,
  User,
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { environment } from '../../environments/environment';

// Equivale a firebase.js + el estado de auth que en React vivía en App.jsx (useState + useEffect)
@Injectable({ providedIn: 'root' })
export class FirebaseService {
  readonly app = initializeApp(environment.firebase);
  readonly auth = getAuth(this.app);
  readonly db = getFirestore(this.app);
  private readonly googleProvider = new GoogleAuthProvider();

  // Estado de sesión como signals: la plantilla se actualiza sola al cambiar
  readonly ready = signal(false);
  readonly user = signal<User | null>(null);

  constructor() {
    onAuthStateChanged(this.auth, (u) => {
      this.user.set(u);
      this.ready.set(true);
    });
  }

  async signInWithGoogle(): Promise<void> {
    try {
      await signInWithPopup(this.auth, this.googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        await signInWithRedirect(this.auth, this.googleProvider);
        return;
      }
      throw err;
    }
  }

  async signOutUser(): Promise<void> {
    await signOut(this.auth);
  }
}
