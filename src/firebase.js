import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyADHAPG6-NLNfiomTz-Yb9CBHePwEmlV10",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "quotation-generator-333ad.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "quotation-generator-333ad",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "quotation-generator-333ad.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "816968769148",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:816968769148:web:026c8e8629bf0d06af73f9",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-FC72WDRG2J"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;
