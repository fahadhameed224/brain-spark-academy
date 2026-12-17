import { initializeApp } from "firebase/app";
import { getAuth,signInWithEmailAndPassword } from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  writeBatch
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBdE0-oFF2ajjlP_1us5eQjNpl1rNoIWPw",
  authDomain: "brain-spark-academy.firebaseapp.com",
  projectId: "brain-spark-academy",
  storageBucket: "brain-spark-academy.firebasestorage.app",
  messagingSenderId: "560541194804",
  appId: "1:560541194804:web:8d1b00c79222ef405b4861"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  writeBatch,
  signInWithEmailAndPassword
};
