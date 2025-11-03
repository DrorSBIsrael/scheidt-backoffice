// src/config/firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// 🔴 החלף את הערכים האלה בנתונים שקיבלת מFirebase Console
const firebaseConfig = {
    apiKey: "AIzaSyDzdMFfvvl8yjT81dbb4KM0V1ubdPbQEVU",
    authDomain: "scheidt-backoffice.firebaseapp.com",
    projectId: "scheidt-backoffice",
    storageBucket: "scheidt-backoffice.firebasestorage.app",
    messagingSenderId: "33534313619",
    appId: "1:33534313619:web:d24e821d8d5646f092b966",
};

// אתחול Firebase
const app = initializeApp(firebaseConfig);

// ייצוא השירותים
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
