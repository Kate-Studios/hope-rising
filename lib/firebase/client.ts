import { initializeApp, getApps, getApp } from "firebase/app";
import {
    getAuth,
    connectAuthEmulator,
    GoogleAuthProvider
} from "firebase/auth";
import {
    getFirestore,
    connectFirestoreEmulator
} from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

const useEmulators =
    process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true";

const firebaseConfig = useEmulators
    ? {
        apiKey: "demo-api-key",
        authDomain: "demo-hoperising.firebaseapp.com",
        projectId: "demo-hoperising"
    }
    : {
        apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
        authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
        measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
    };

const isNewApp = getApps().length === 0;
const app = isNewApp ? initializeApp(firebaseConfig) : getApp();

const auth = getAuth(app);
const db = getFirestore(app);

if (useEmulators && isNewApp) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099");
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
}

let analytics;

if (!useEmulators && typeof window !== "undefined") {
    isSupported().then((supported) => {
        if (supported) {
            if (process.env.NEXT_PUBLIC_ENABLE_GOOGLE_ANALYTICS === "true") {
                analytics = getAnalytics(app);
            }
        }
    });
}

const googleProvider = new GoogleAuthProvider();

export { auth, db, analytics, googleProvider };