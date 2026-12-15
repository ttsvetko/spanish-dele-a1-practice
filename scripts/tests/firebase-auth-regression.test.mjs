import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const service = readFileSync(new URL('../../src/app/progress-sync.service.ts', import.meta.url), 'utf8');
const component = readFileSync(new URL('../../src/app/app.component.ts', import.meta.url), 'utf8');

test('restores persisted Firebase auth before creating an anonymous session', () => {
  const ready = service.indexOf('await this.auth.authStateReady()');
  const guest = service.indexOf('await signInAnonymously(this.auth)');
  assert.ok(ready >= 0 && guest > ready);
  assert.match(service, /await setPersistence\(this\.auth, indexedDBLocalPersistence\)/);
  assert.match(service, /await setPersistence\(this\.auth, browserLocalPersistence\)/);
  assert.match(service, /await setPersistence\(this\.auth, inMemoryPersistence\)/);
});

test('links an anonymous account to Google and falls back only for an existing identity', () => {
  assert.match(service, /linkWithPopup\(this\.auth\.currentUser, provider\)/);
  assert.match(service, /auth\/credential-already-in-use/);
  assert.match(service, /auth\/email-already-in-use/);
  assert.match(service, /signInWithPopup\(this\.auth, provider\)/);
});

test('Google logout returns the app to an anonymous guest session', () => {
  const signOut = service.indexOf('await signOut(this.auth)');
  const guest = service.indexOf('await signInAnonymously(this.auth)', signOut);
  assert.ok(signOut >= 0 && guest > signOut);
});

test('queued cloud writes capture the account and progress snapshot before enqueueing', () => {
  const captureUser = service.indexOf('const user = this.currentUser');
  const captureDb = service.indexOf('const db = this.db', captureUser);
  const snapshot = service.indexOf('const snapshot = {', captureDb);
  const enqueue = service.indexOf('this.saveQueue.enqueue', snapshot);
  assert.ok(captureUser >= 0 && captureDb > captureUser && snapshot > captureDb && enqueue > snapshot);
  assert.match(service, /doc\(db, 'users', user\.uid\)/);
});

test('Google sign-in merges progress as it exists after the popup returns', () => {
  const connectStart = component.indexOf('async connectGoogle()');
  const connectEnd = component.indexOf('private get basePath', connectStart);
  const method = component.slice(connectStart, connectEnd);
  assert.ok(method.indexOf('await this.progressSync.connectGoogle()') >= 0);
  assert.ok(method.indexOf('await this.progressSync.loadProgress()') > method.indexOf('await this.progressSync.connectGoogle()'));
  assert.ok(method.indexOf('this.mergeProgress(cloud,this.progressPayload())') > method.indexOf('await this.progressSync.loadProgress()'));
  assert.doesNotMatch(method, /const local=this\.progressPayload\(\)/);
});
