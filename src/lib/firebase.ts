import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const isFirebaseClientConfigured = Boolean(
  firebaseConfig?.apiKey && firebaseConfig?.projectId && firebaseConfig?.appId
);

let authInstance: Auth | null = null;
let googleProviderInstance: GoogleAuthProvider | null = null;

if (isFirebaseClientConfigured) {
  const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  authInstance = getAuth(app);
  googleProviderInstance = new GoogleAuthProvider();
}

export const auth = authInstance;
export const googleAuthProvider = googleProviderInstance;
