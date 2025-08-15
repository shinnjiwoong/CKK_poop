// src/lib/firebase.ts
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, signInAnonymously } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyCxmBnEDomt-EE7JhJ5pGkKEALC2jr56C4",
    authDomain: "type-your-shit.firebaseapp.com",
    projectId: "type-your-shit",
    storageBucket: "type-your-shit.firebasestorage.app",
    messagingSenderId: "278263378864",
    appId: "1:278263378864:web:91228a2b39c500716e9c75",
    measurementId: "G-5X5RRQ82F5"
  };

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);
const auth = getAuth(app);

export { db, auth, signInAnonymously };