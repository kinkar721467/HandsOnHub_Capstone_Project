import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import config from "../config/config.js";

let adminAuth = null;

export function getFirebaseAdminAuth() {
  if (adminAuth) return adminAuth;

  const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } = config;

  if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY) {
    console.warn("[firebase-admin] Firebase credentials not set — OAuth token verification disabled.");
    return null;
  }

  if (!getApps().length) {
    initializeApp({
      credential: cert({
        projectId:   FIREBASE_PROJECT_ID,
        clientEmail: FIREBASE_CLIENT_EMAIL,
        privateKey:  FIREBASE_PRIVATE_KEY,
      }),
    });
  }

  adminAuth = getAuth();
  return adminAuth;
}
