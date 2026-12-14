import { Injectable } from '@angular/core';
import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth, GoogleAuthProvider, User, browserLocalPersistence, indexedDBLocalPersistence, getAuth, linkWithPopup,
  onAuthStateChanged, setPersistence, signInAnonymously, signInWithPopup, signOut
} from 'firebase/auth';
import {
  Firestore, doc, getDoc, getFirestore, serverTimestamp, setDoc
} from 'firebase/firestore';
import { firebaseConfig, firebaseConfigured } from './firebase-config';

@Injectable({ providedIn: 'root' })
export class ProgressSyncService {
  readonly configured = firebaseConfigured;
  private app: FirebaseApp | null = null;
  private auth: Auth | null = null;
  private db: Firestore | null = null;

  get currentUser(): User | null {
    return this.auth?.currentUser ?? null;
  }

  async initialize(): Promise<User | null> {
    if (!this.configured) return null;
    this.app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    this.auth = getAuth(this.app);
    this.db = getFirestore(this.app);

    // Wait until Firebase has restored the previous session before reading currentUser.
    await this.auth.authStateReady();

    // Prefer IndexedDB persistence; fall back to localStorage on restricted browsers.
    try {
      await setPersistence(this.auth, indexedDBLocalPersistence);
    } catch (error) {
      console.warn('IndexedDB persistence unavailable; falling back to browser local persistence.', error);
      await setPersistence(this.auth, browserLocalPersistence);
    }

    if (!this.auth.currentUser) {
      await signInAnonymously(this.auth);
    }
    return this.auth.currentUser;
  }

  async connectGoogle(): Promise<User> {
    if (!this.auth) throw new Error('Firebase Authentication не е инициализиран.');
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    if (this.auth.currentUser?.isAnonymous) {
      try {
        const linked = await linkWithPopup(this.auth.currentUser, provider);
        return linked.user;
      } catch (error: any) {
        if (!['auth/credential-already-in-use', 'auth/email-already-in-use'].includes(error?.code)) {
          throw error;
        }
        // The Google identity already belongs to an account. Sign in to it;
        // the app will merge the current guest's local progress afterwards.
      }
    }

    const credential = await signInWithPopup(this.auth, provider);
    return credential.user;
  }

  async logoutGoogle(): Promise<User> {
    if (!this.auth) throw new Error('Firebase Authentication не е инициализиран.');
    await signOut(this.auth);
    // Return to a fresh guest session so local progress can keep syncing.
    const guest = await signInAnonymously(this.auth);
    return guest.user;
  }

  async loadProgress(): Promise<any | null> {
    const user = this.currentUser;
    if (!this.db || !user) return null;
    const snapshot = await getDoc(doc(this.db, 'users', user.uid));
    return snapshot.exists() ? snapshot.data() : null;
  }

  async saveProgress(progress: { completed: number[]; learned: string[]; quizResults: any[] }): Promise<void> {
    const user = this.currentUser;
    if (!this.db || !user) return;
    await setDoc(doc(this.db, 'users', user.uid), {
      ...progress,
      updatedAt: serverTimestamp()
    }, { merge: true });
  }
}
