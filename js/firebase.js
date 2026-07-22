// ================================
// FIREBASE CONFIG
// ================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

import {
    getAuth
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

// Configuración de Firebase

const firebaseConfig = {

    apiKey: "AIzaSyC5_UCmp3-5Y-aiZc6fiDdCINcj3brKdyA",

    authDomain: "registroqr-c12b7.firebaseapp.com",

    projectId: "registroqr-c12b7",

    storageBucket: "registroqr-c12b7.firebasestorage.app",

    messagingSenderId: "224189487059",

    appId: "1:224189487059:web:df9f6808659f2012588126"

};

// Inicializar Firebase

const app = initializeApp(firebaseConfig);

// Inicializar Firestore

const db = getFirestore(app);

// Inicializar Auth

const auth = getAuth(app);

// Exportar la base de datos y la autenticación

export { db, auth };