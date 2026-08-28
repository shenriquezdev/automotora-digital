"use client";

import { initializeApp, getApps, type FirebaseApp, type FirebaseOptions } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore";
import { connectStorageEmulator, getStorage, type FirebaseStorage } from "firebase/storage";
import { connectFunctionsEmulator, getFunctions, type Functions } from "firebase/functions";

// Todas las variables vienen del proyecto de Firebase creado en la consola
// (ver demo/04-plan-de-configuracion.md). Se cargan vía NEXT_PUBLIC_* porque
// el SDK de Firebase corre en el navegador (no hay backend Next.js).
const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// `next build --output export` prerenderiza los Client Components en Node
// (no en un navegador real). Como este proyecto no tiene backend propio,
// evitamos inicializar el SDK de Firebase fuera del navegador: allí nunca
// se llega a usar `auth`/`db`/etc. porque todo el código que los consume
// vive dentro de useEffect/handlers, que solo corren tras la hidratación.
const app: FirebaseApp | undefined =
  typeof window !== "undefined"
    ? getApps().length
      ? getApps()[0]
      : initializeApp(firebaseConfig)
    : undefined;

export const auth = app ? getAuth(app) : (undefined as unknown as Auth);
export const db = app ? getFirestore(app) : (undefined as unknown as Firestore);
export const storage = app ? getStorage(app) : (undefined as unknown as FirebaseStorage);
// Debe coincidir con la región donde se despliegan las Cloud Functions (functions/).
export const functions = app
  ? getFunctions(app, process.env.NEXT_PUBLIC_FUNCTIONS_REGION ?? "us-central1")
  : (undefined as unknown as Functions);

// Para desarrollo local contra `firebase emulators:start` sin tocar el
// proyecto real (ver demo/06-como-ejecutar-el-codigo.md).
if (app && process.env.NEXT_PUBLIC_USE_EMULATORS === "true") {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  connectStorageEmulator(storage, "127.0.0.1", 9199);
  connectFunctionsEmulator(functions, "127.0.0.1", 5001);
}

export default app;
