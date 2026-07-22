import { auth } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

const formLogin = document.getElementById("formLogin");
const mensajeError = document.getElementById("mensajeError");

/* =================================
   SI YA HAY SESIÓN, SALTAR LOGIN
================================= */

onAuthStateChanged(auth, (usuario) => {

    if (usuario) {

        window.location.href = "index.html";

    }

});

/* =================================
   INICIAR SESIÓN
================================= */

formLogin.addEventListener("submit", async (e) => {

    e.preventDefault();

    mensajeError.classList.add("d-none");

    const correo = document.getElementById("correo").value.trim();
    const password = document.getElementById("password").value;

    try {

        await signInWithEmailAndPassword(auth, correo, password);

        window.location.href = "index.html";

    } catch (error) {

        console.error(error);

        mensajeError.textContent = "Correo o contraseña incorrectos";

        mensajeError.classList.remove("d-none");

    }

});