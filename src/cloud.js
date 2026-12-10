// Optional cloud sync with Firebase. A parent signs in with Google or with an email and password; every player's progress is
// kept in Firestore at families/{uid} and merged player by player with each device.
// Firebase is bundled in src/vendor/firebase.478d2f18.js and only loaded once sync is used.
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
  if (code === 'app/stale') return 'The app is still updating. Close it completely, open it again, then try once more.';
  if (code.includes('popup-closed') || code.includes('cancelled-popup')) return 'Sign in was cancelled.';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) return 'That email and password don\'t match an account. Check them, or tap Create account if this is your first time.';
  if (code.includes('email-already-in-use')) return 'An account with this email already exists. Tap Sign in instead.';
  if (code.includes('invalid-email') || code.includes('missing-email')) return 'Please type a full email address, like name@example.com.';
  if (code.includes('weak-password') || code.includes('missing-password')) return 'Choose a password with at least 6 characters.';
  if (code.includes('too-many-requests')) return 'Too many tries. Wait a few minutes, then try again.';
  if (code.includes('unauthorized-domain')) return 'This website is not allowed to sign in yet. In Firebase, add it under Authentication, Settings, Authorized domains.';
  if (code.includes('operation-not-allowed')) return 'Google sign in is not turned on yet. In Firebase, enable it under Authentication, Sign-in method.';
  if (code.includes('permission-denied')) return 'The cloud database refused the save. Check the Firestore rules in Firebase.';
  if (code.includes('not-found')) return 'The cloud database is not created yet. In Firebase, open Firestore Database and create it.';
  if (code.includes('unavailable') || code.includes('network') || !navigator.onLine) return 'No internet right now. Progress is safe on this device and will sync later.';
  return `${what} failed (${code || err?.message || 'unknown error'}). Check the internet connection and try again.`;
}

async function load() {
  if (fb) return;
  fb = await import('./vendor/firebase.478d2f18.js');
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

/** Sign in, or make a new account, with an email address and password. */
export async function signInEmail(email, password, create = false) {
  set({ state: 'working', msg: create ? 'Creating your account…' : 'Signing in…' });
  try {
    await load();
    const go = create ? fb.createUserWithEmailAndPassword : fb.signInWithEmailAndPassword;
    if (typeof go !== 'function') throw Object.assign(new Error(), { code: 'app/stale' });
    await go(auth, email.trim(), password);
    set({ msg: '' });
  } catch (err) {
    set({ state: 'error', msg: explain(err, create ? 'Creating the account' : 'Sign in') });
  }
}

/** Email a link to choose a new password. */
export async function resetPassword(email) {
  if (!email.trim()) { set({ state: 'error', msg: 'Type your email address first, then tap Forgot password.' }); return; }
  set({ state: 'working', msg: 'Sending…' });
  try {
    await load();
    await fb.sendPasswordResetEmail(auth, email.trim());
    set({ state: 'off', msg: `If an account exists for ${email.trim()}, an email to reset the password is on its way. Check the spam folder too.` });
  } catch (err) {
    set({ state: 'error', msg: explain(err, 'Sending the email') });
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
