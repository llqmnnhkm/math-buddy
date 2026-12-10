// Optional cloud sync with Firebase. A parent signs in with Google; every player's progress is
// kept in Firestore at families/{uid} and merged player by player with each device.
// Firebase is bundled in src/vendor/firebase.js and only loaded once sync is used.
import { FIREBASE_CONFIG } from './firebase-config.js';
import { cloudSnapshot, mergeStates, applyMerged, readBackup, setSaveListener } from './db.js';

const SIGNED_IN_KEY = 'mathbuddy:cloud'; // remembers that sync is on, so Firebase loads on start
let fb = null;          // the Firebase module, once loaded
let auth = null, store = null;
let user = null;
let status = { state: 'off', msg: '', last: null };
const listeners = new Set();
let onRemoteChange = () => {};
let canApplyNow = () => true;
let timer = null, syncing = false, again = false;

const set = patch => { status = { ...status, ...patch }; listeners.forEach(fn => fn(status, user)); };
export const cloudStatus = () => ({ ...status, email: user?.email || null, signedIn: !!user });
export const onCloudStatus = fn => { listeners.add(fn); return () => listeners.delete(fn); };

const remembered = () => { try { return localStorage.getItem(SIGNED_IN_KEY) === 'on'; } catch { return false; } };
const remember = on => { try { on ? localStorage.setItem(SIGNED_IN_KEY, 'on') : localStorage.removeItem(SIGNED_IN_KEY); } catch { /* ignore */ } };

/** Plain words for the errors a parent is likely to meet. */
function explain(err, what = 'Sync') {
  const code = err?.code || '';
  if (code.includes('popup-closed') || code.includes('cancelled-popup')) return 'Sign in was cancelled.';
  if (code.includes('unauthorized-domain')) return 'This website is not allowed to sign in yet. In Firebase, add it under Authentication, Settings, Authorized domains.';
  if (code.includes('operation-not-allowed')) return 'Google sign in is not turned on yet. In Firebase, enable it under Authentication, Sign-in method.';
  if (code.includes('permission-denied')) return 'The cloud database refused the save. Check the Firestore rules in Firebase.';
  if (code.includes('not-found')) return 'The cloud database is not created yet. In Firebase, open Firestore Database and create it.';
  if (code.includes('unavailable') || code.includes('network') || !navigator.onLine) return 'No internet right now. Progress is safe on this device and will sync later.';
  return `${what} failed (${code || err?.message || 'unknown error'}). Check the internet connection and try again.`;
}

async function load() {
  if (fb) return;
  fb = await import('./vendor/firebase.js');
  const app = fb.initializeApp(FIREBASE_CONFIG);
  auth = fb.getAuth(app);
  store = fb.getFirestore(app);
  await new Promise(resolve => {
    let first = true;
    fb.onAuthStateChanged(auth, u => {
      user = u;
      remember(!!u);
      set({ state: u ? 'idle' : 'off', msg: u ? status.msg : '' });
      if (u) syncSoon(0);
      if (first) { first = false; resolve(); }
    });
  });
  // Finish a sign in that went through a full page redirect.
  try { await fb.getRedirectResult(auth); } catch (err) { set({ state: 'error', msg: explain(err) }); }
}

/**
 * Start up: load Firebase only if this device already uses sync.
 * onChange runs after the cloud brings new progress; canApply says whether it is safe right now
 * (not in the middle of a game).
 */
export function initCloud({ onChange, canApply }) {
  onRemoteChange = onChange || onRemoteChange;
  canApplyNow = canApply || canApplyNow;
  setSaveListener(() => { if (user) syncSoon(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && user) syncSoon(0); });
  window.addEventListener('online', () => { if (user) syncSoon(0); });
  if (remembered()) load().catch(err => set({ state: 'error', msg: explain(err) }));
}

export async function signIn() {
  set({ state: 'working', msg: 'Opening Google sign in…' });
  try {
    await load();
    const provider = new fb.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await fb.signInWithPopup(auth, provider);
    } catch (err) {
      // Home Screen apps can block popups; a full page redirect works there.
      if (/popup-blocked|operation-not-supported|web-storage-unsupported/.test(err?.code || '')) {
        await fb.signInWithRedirect(auth, provider);
        return;
      }
      throw err;
    }
  } catch (err) {
    set({ state: 'error', msg: explain(err, 'Sign in') });
  }
}

export async function signOutCloud() {
  if (!fb) return;
  await fb.signOut(auth);
  remember(false);
  set({ state: 'off', msg: 'Signed out. Progress stays on this device.' });
}

/** Sync after a short pause, so a burst of answers becomes one save. */
export function syncSoon(delay = 4000) {
  clearTimeout(timer);
  timer = setTimeout(() => { syncNow().catch(() => {}); }, delay);
}

/** Check a copy from the cloud the same way a backup file is checked. */
function readCloud(data) {
  const parsed = JSON.parse(data);
  const profiles = readBackup(JSON.stringify({ app: 'math-buddy', profiles: parsed.profiles || [] }));
  const deleted = {};
  for (const [id, t] of Object.entries(parsed.deleted || {})) {
    if (/^[\w-]+$/.test(id) && Number.isFinite(t)) deleted[id] = t;
  }
  return { profiles, deleted };
}

export async function syncNow() {
  if (!user || !store) return;
  if (syncing) { again = true; return; }
  if (!navigator.onLine) { set({ state: 'error', msg: explain({ code: 'unavailable' }) }); return; }
  syncing = true;
  set({ state: 'working', msg: 'Syncing…' });
  try {
    const ref = fb.doc(store, 'families', user.uid);
    const snap = await fb.getDoc(ref);
    const local = cloudSnapshot();
    let remote = { profiles: [], deleted: {} };
    if (snap.exists()) {
      try { remote = readCloud(snap.data().data); } catch { /* a broken cloud copy is replaced by this device's */ }
    }
    const merged = mergeStates(local, remote);
    // In a game the player object is in use, so new progress from the cloud waits for the next sync.
    if (canApplyNow() && applyMerged(merged)) onRemoteChange();
    const text = JSON.stringify(merged);
    if (!snap.exists() || snap.data().data !== text) {
      await fb.setDoc(ref, { data: text, updated: Date.now(), version: 1 });
    }
    set({ state: 'idle', msg: '', last: Date.now() });
  } catch (err) {
    set({ state: 'error', msg: explain(err) });
  } finally {
    syncing = false;
    if (again) { again = false; syncSoon(1000); }
  }
}
