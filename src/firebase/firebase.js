import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";
import { getFunctions } from "firebase/functions";

const firebaseConfig = {
  apiKey: "AIzaSyDbxmbGAF4zH9W2r6nQzxxFvvPrEpePnAU",
  authDomain: "pgi-emp.firebaseapp.com",
  databaseURL: "https://pgi-emp-default-rtdb.firebaseio.com",
  projectId: "pgi-emp",
  storageBucket: "pgi-emp.firebasestorage.app",
  messagingSenderId: "214807818687",
  appId: "1:1783d59a4e97ab00e9310a",
};

const app = initializeApp(firebaseConfig);

export const database = getDatabase(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
export const functions = getFunctions(app, "us-central1");
export default app;
