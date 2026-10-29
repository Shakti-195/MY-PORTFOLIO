
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDh8cUZP6UWWDgQZJL6_mL-AghGosXyopQ",
  authDomain: "myportfolio-4225b.firebaseapp.com",
  projectId: "myportfolio-4225b",
  storageBucket: "myportfolio-4225b.firebasestorage.app",
  messagingSenderId: "715947684019",
  appId: "1:715947684019:web:1a1e9d2782dc439a88c0c6",
  measurementId: "G-PPSVMH259Z",
  databaseURL:
    "https://myportfolio-4225b-default-rtdb.asia-southeast1.firebasedatabase.app/",
};

const app = initializeApp(firebaseConfig);

export const db = getDatabase(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
