import { initializeApp, getApps } from "firebase/app";
import { getAuth, GoogleAuthProvider, GithubAuthProvider } from "firebase/auth";

const apiKey            = import.meta.env.VITE_FIREBASE_API_KEY;
const authDomain        = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
const projectId         = import.meta.env.VITE_FIREBASE_PROJECT_ID;
const storageBucket     = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET;
const messagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID;
const appId             = import.meta.env.VITE_FIREBASE_APP_ID;

export const firebaseConfigured = !!(apiKey && projectId && appId);

let _auth           = null;
let _googleProvider = null;
let _githubProvider = null;

function getFirebaseApp() {
  if (!firebaseConfigured) return null;
  if (getApps().length) return getApps()[0];
  return initializeApp({ apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId });
}

export function getFirebaseAuth() {
  if (!firebaseConfigured) return null;
  if (!_auth) _auth = getAuth(getFirebaseApp());
  return _auth;
}

export function getGoogleProvider() {
  if (!_googleProvider) {
    _googleProvider = new GoogleAuthProvider();
    // Always show account picker
    _googleProvider.setCustomParameters({ prompt: "select_account" });
    _googleProvider.addScope("email");
    _googleProvider.addScope("profile");
  }
  return _googleProvider;
}

export function getGithubProvider() {
  if (!_githubProvider) {
    _githubProvider = new GithubAuthProvider();
    // Request email + profile scopes — forces GitHub to show consent screen
    _githubProvider.addScope("read:user");
    _githubProvider.addScope("user:email");
    // Allow signup via GitHub
    _githubProvider.setCustomParameters({ allow_signup: "true" });
  }
  return _githubProvider;
}
