import { Injectable } from '@angular/core';
import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth, GoogleAuthProvider, User, browserLocalPersistence, indexedDBLocalPersistence, inMemoryPersistence, getAuth, linkWithPopup,
  setPersistence, signInAnonymously, signInWithPopup, signOut
} from 'firebase/auth';
import {
  Firestore, doc, getDoc, getFirestore, serverTimestamp, setDoc
} from 'firebase/firestore';
import { firebaseConfig, firebaseConfigured } from './firebase-config';
import { SerializedWriteQueue } from './progress-data.mjs';

@Injectable({ providedIn: 'root' })
export class ProgressSyncService {
  readonly configured = firebaseConfigured;
  private app: FirebaseApp | null = null;
  private auth: Auth | null = null;
  private db: Firestore | null = null;
  private readonly saveQueue = new SerializedWriteQueue();

  get currentUser(): User | null {
    return this.auth?.currentUser ?? null;
  }

  async initialize(): Promise<User | null> {
    if (!this.configured) return null;
    this.app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    // getAuth safely reuses an Auth instance if Firebase has already initialized it.
    this.auth = getAuth(this.app);
    this.db = getFirestore(this.app);

    // Persist auth state in IndexedDB (Firebase's preferred durable browser store).
    // Configure it before waiting for restoration to avoid a guest-session race.
    try {
      await setPersistence(this.auth, indexedDBLocalPersistence);
    } catch (error) {
      // Some browsers or privacy settings block IndexedDB. Fall back to local
      // storage, then in-memory auth, instead of disabling cloud progress.
      try {
        await setPersistence(this.auth, browserLocalPersistence);
      } catch {
        await setPersistence(this.auth, inMemoryPersistence);
      }
      console.warn('Firebase IndexedDB persistence is unavailable; using a fallback.', error);
    }

    // Do not create a guest account until the persisted Google session is restored.
    await this.auth.authStateReady();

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

  async saveProgress(progress: { completed: number[]; completedUnits?: string[]; learned: string[]; quizResults: any[]; learningTestResults?: any[] }): Promise<void> {
    // Capture the destination account and an immutable snapshot now. A queued
    // write must never follow a later account switch and land in another user.
    const user = this.currentUser;
    const db = this.db;
    if (!db || !user) return;

    const snapshot = {
      completed: [...progress.completed],
      completedUnits: [...(progress.completedUnits || [])],
      learned: [...progress.learned],
      quizResults: progress.quizResults.map(result => ({ ...result })),
      learningTestResults: (progress.learningTestResults || []).map(result => ({ ...result }))
    };

    // Serialize writes so a slower, older request cannot overwrite newer progress.
    await this.saveQueue.enqueue(async () => {
      await setDoc(doc(db, 'users', user.uid), {
        ...snapshot,
        updatedAt: serverTimestamp()
      }, { merge: true });
    });
  }
}
