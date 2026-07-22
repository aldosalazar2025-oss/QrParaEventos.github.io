import { auth } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

/* =================================
   PROTEGER LA PÁGINA
   Si no hay sesión, redirige a login.html
================================= */

onAuthStateChanged(auth, (usuario) => {

    if (!usuario) {

        window.location.href = "login.html";

    }

});

/* =================================
   CERRAR SESIÓN
   Se engancha automáticamente a cualquier
   elemento con id="btnLogout"
================================= */

document.addEventListener("DOMContentLoaded", () => {

    const btnLogout = document.getElementById("btnLogout");

    if (btnLogout) {

        btnLogout.addEventListener("click", async () => {

            try {

                await signOut(auth);

                window.location.href = "login.html";

            } catch (error) {

                console.error(error);

                alert("Error al cerrar sesión");

            }

        });

    }

});
