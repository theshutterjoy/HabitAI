
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "habitai-91d2o",
  "appId": "1:552686552186:web:429416a55c97618be9e7c3",
  "storageBucket": "habitai-91d2o.firebasestorage.app",
  "apiKey": "AIzaSyBMxynhS8T5cuy70H2QD2uHBxAMrf0EIKc",
  "authDomain": "habitai-91d2o.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "552686552186"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
