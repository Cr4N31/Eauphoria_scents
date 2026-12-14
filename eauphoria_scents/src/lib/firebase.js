import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported as isAnalyticsSupported } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBFRZKXfy6dTsOdb8ycG1Vq9V_jse2YaZY",
  authDomain: "eauphoria-25fbb.firebaseapp.com",
  projectId: "eauphoria-25fbb",
  storageBucket: "eauphoria-25fbb.firebasestorage.app",
  messagingSenderId: "54574286425",
  appId: "1:54574286425:web:2b415d4008f338488c9348",
  measurementId: "G-CJNBNXMHKM",
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export const analyticsPromise =
  typeof window !== "undefined"
    ? isAnalyticsSupported()
        .then((supported) => (supported ? getAnalytics(app) : null))
        .catch(() => null)
    : Promise.resolve(null);
