import { db } from "./firebase.js";

import {
    collection,
    addDoc
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


/* ===========================
   PRELLENAR "EVENTO" DESDE LA URL
   Si el link trae ?evento=NombreDelEvento,
   se rellena y se bloquea ese campo para
   que todos los que usen el mismo link
   queden con el mismo evento.
=========================== */

const parametros = new URLSearchParams(window.location.search);
const eventoDesdeUrl = parametros.get("evento");

const campoEvento = document.getElementById("evento");

if (eventoDesdeUrl) {

    campoEvento.value = eventoDesdeUrl;
    campoEvento.readOnly = true;

}


const formulario = document.getElementById("formRegistroPublico");
const mensajeError = document.getElementById("mensajeError");
const pantallaExito = document.getElementById("pantallaExito");
const nombreConfirmado = document.getElementById("nombreConfirmado");
const btnRegistrarOtro = document.getElementById("btnRegistrarOtro");

formulario.addEventListener("submit", guardar);

function mostrarError(texto) {

    mensajeError.textContent = texto;
    mensajeError.classList.remove("d-none");

}

function ocultarError() {

    mensajeError.classList.add("d-none");

}

async function guardar(e) {

    e.preventDefault();

    ocultarError();

    const nombre = document.getElementById("nombre").value.trim();
    const apellido = document.getElementById("apellido").value.trim();
    const dni = document.getElementById("dni").value.trim();
    const correo = document.getElementById("correo").value.trim();
    const evento = campoEvento.value.trim();
    const institucion = document.getElementById("institucion").value.trim();

    if (!nombre) {

        mostrarError("Por favor ingresa tu nombre");
        return;

    }

    if (!/^\d{8}$/.test(dni)) {

        mostrarError("El DNI debe tener 8 dígitos numéricos");
        return;

    }

    if (!evento) {

        mostrarError("Por favor indica el evento");
        return;

    }

    const botonGuardar = document.getElementById("btnEnviarRegistro");

    botonGuardar.disabled = true;
    const textoOriginal = botonGuardar.innerHTML;
    botonGuardar.innerHTML =
        `<span class="spinner-border spinner-border-sm"></span> Enviando...`;

    try {

        // Nota: al ser un formulario público (sin login), no se
        // puede consultar si el DNI ya existe (eso requiere estar
        // autenticado por seguridad). Si hay un duplicado, el
        // organizador podrá revisarlo luego desde "Asistencia".

        const codigoQR = "INV-" + Date.now();

        await addDoc(collection(db, "Invitados"), {

            nombre,
            apellido,
            dni,
            correo,
            evento,
            institucion,
            codigoQR,
            estado: "Pendiente",
            fechaRegistro: new Date()

        });

        nombreConfirmado.textContent = `${nombre} ${apellido}`.trim();

        formulario.classList.add("d-none");
        pantallaExito.classList.remove("d-none");

    } catch (error) {

        console.error(error);
        mostrarError("Ocurrió un error al enviar tu registro. Inténtalo nuevamente.");

    } finally {

        botonGuardar.disabled = false;
        botonGuardar.innerHTML = textoOriginal;

    }

}

btnRegistrarOtro.addEventListener("click", () => {

    formulario.reset();

    if (eventoDesdeUrl) {

        campoEvento.value = eventoDesdeUrl;

    }

    pantallaExito.classList.add("d-none");
    formulario.classList.remove("d-none");

});
