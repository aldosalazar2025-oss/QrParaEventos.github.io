import { db } from "./firebase.js";

import {
    collection,
    query,
    where,
    getDocs,
    updateDoc,
    doc,
    Timestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const resultado = document.getElementById("resultado");

let procesando = false;


/* =================================
   SONIDO DE ÉXITO
   Generado con Web Audio API, no
   depende de ningún archivo externo
================================= */

function reproducirSonidoExito() {

    try {

        const contexto = new (window.AudioContext || window.webkitAudioContext)();

        const oscilador = contexto.createOscillator();

        const volumen = contexto.createGain();

        oscilador.connect(volumen);

        volumen.connect(contexto.destination);

        oscilador.type = "sine";

        oscilador.frequency.setValueAtTime(880, contexto.currentTime);

        oscilador.frequency.setValueAtTime(1175, contexto.currentTime + 0.12);

        volumen.gain.setValueAtTime(0.2, contexto.currentTime);

        volumen.gain.exponentialRampToValueAtTime(0.001, contexto.currentTime + 0.3);

        oscilador.start(contexto.currentTime);

        oscilador.stop(contexto.currentTime + 0.3);

    } catch (error) {

        console.error("No se pudo reproducir el sonido:", error);

    }

}


/* =================================
   FORMATEAR HORA EXACTA
================================= */

function formatearHora(fecha) {

    return fecha.toLocaleTimeString("es-PE", {

        hour: "2-digit",

        minute: "2-digit",

        second: "2-digit"

    });

}


/* =================================
   CUANDO SE DETECTA UN QR
================================= */

async function onScanSuccess(decodedText) {

    // Evitar lecturas repetidas
    if (procesando) return;

    procesando = true;

    console.log("Código detectado:", decodedText);

    // Detener temporalmente el lector
    scanner.clear();

    await verificarInvitado(decodedText);

}


/* =================================
   BUSCAR INVITADO EN FIRESTORE
================================= */

async function verificarInvitado(codigoQR) {

    try {

        const invitadosRef = collection(db, "Invitados");

        const consulta = query(

            invitadosRef,

            where("codigoQR", "==", codigoQR)

        );

        const resultadoConsulta = await getDocs(consulta);


        // SI NO EXISTE

        if (resultadoConsulta.empty) {

            mostrarResultado(

                "Código QR no válido",

                "danger",

                "fa-circle-xmark"

            );

            reiniciarScanner();

            return;

        }


        // OBTENER INVITADO

        const documento = resultadoConsulta.docs[0];

        const invitado = documento.data();


        // VERIFICAR SI YA INGRESÓ

        if (invitado.estado === "Ingresó") {

            const horaPrevia = invitado.horaIngreso

                ? ` a las ${formatearHora(invitado.horaIngreso.toDate())}`

                : "";

            mostrarResultado(

                `${invitado.nombre} ${invitado.apellido} ya registró su ingreso${horaPrevia}`,

                "warning",

                "fa-triangle-exclamation"

            );

            reiniciarScanner();

            return;

        }


        // ACTUALIZAR ASISTENCIA (se refleja al instante en Dashboard y Asistencia)

        const horaIngreso = Timestamp.now();

        await updateDoc(

            doc(db, "Invitados", documento.id),

            {

                estado: "Ingresó",

                horaIngreso

            }

        );


        // SONIDO + MENSAJE DE ÉXITO CON HORA EXACTA

        reproducirSonidoExito();

        mostrarResultado(

            `¡Bienvenido/a ${invitado.nombre} ${invitado.apellido}! · Ingreso registrado a las ${formatearHora(horaIngreso.toDate())}`,

            "success",

            "fa-circle-check"

        );


        reiniciarScanner();


    } catch (error) {

        console.error(error);

        mostrarResultado(

            "Ocurrió un error al procesar el código",

            "danger",

            "fa-triangle-exclamation"

        );

        reiniciarScanner();

    }

}


/* =================================
   MOSTRAR RESULTADO
================================= */

function mostrarResultado(mensaje, tipo, icono) {

    resultado.innerHTML = `

        <div class="alert alert-${tipo} text-center shadow">

            <h3>

                <i class="fa-solid ${icono}"></i>

                ${mensaje}

            </h3>

        </div>

    `;

}


/* =================================
   REINICIAR ESCÁNER
================================= */

function reiniciarScanner() {

    setTimeout(() => {

        procesando = false;

        scanner.render(

            onScanSuccess,

            onScanFailure

        );

    }, 2500);

}


/* =================================
   ERROR DE LECTURA
================================= */

function onScanFailure(error) {

    // No mostramos errores continuamente
    // porque la cámara está buscando códigos

}


/* =================================
   TRADUCIR TEXTOS DE LA LIBRERÍA
   html5-qrcode genera sus propios botones,
   enlaces y mensajes en inglés directo en el DOM.
   Como no tiene opción de idioma, se traducen
   "al vuelo" observando los cambios del contenedor.
================================= */

const traducciones = {

    "Start Scanning": "Iniciar escaneo",
    "Stop Scanning": "Detener escaneo",
    "Launching Camera...": "Iniciando cámara...",

    "Request Camera Permissions": "Solicitar permisos de cámara",
    "Requesting camera permissions...": "Solicitando permisos de cámara...",
    "Camera Permissions": "Permisos de cámara",

    "Scan an Image File": "Escanear un archivo de imagen",
    "Scan using camera directly": "Escanear con la cámara",

    "Select Camera": "Seleccionar cámara",
    "Switch Camera": "Cambiar cámara",

    "Switch On Torch": "Encender linterna",
    "Switch Off Torch": "Apagar linterna",
    "Torch On": "Encender linterna",
    "Torch Off": "Apagar linterna",
    "Zoom": "Zoom",

    "Choose Image": "Elegir imagen",
    "Choose Another": "Elegir otra",
    "No image chosen": "Ninguna imagen elegida",
    "Loading image...": "Cargando imagen...",
    "Or drop an image to scan": "O suelta una imagen para escanear",
    "Or drop an image to scan (Only image files are supported)":
        "O suelta una imagen para escanear (solo se admiten archivos de imagen)",

    "No camera found on this device.": "No se encontró ninguna cámara en este dispositivo.",
    "No Cameras Found": "No se encontraron cámaras",
    "Camera access denied": "Acceso a la cámara denegado",
    "Camera access is only supported in secure context like https or localhost.":
        "El acceso a la cámara solo es compatible en un contexto seguro como https o localhost.",
    "Scanner paused": "Escáner en pausa",
    "Code Scanner": "Escáner de código"

};


function traducirEscaner() {

    const contenedor = document.getElementById("reader");

    if (!contenedor) return;


    const recorrer = (nodo) => {

        nodo.childNodes.forEach((hijo) => {

            if (hijo.nodeType === Node.TEXT_NODE) {

                const texto = hijo.nodeValue.trim();

                if (texto && traducciones[texto]) {

                    hijo.nodeValue = hijo.nodeValue.replace(

                        texto,

                        traducciones[texto]

                    );

                }

            } else if (hijo.nodeType === Node.ELEMENT_NODE) {

                recorrer(hijo);

            }

        });

    };


    recorrer(contenedor);

}


const contenedorReader = document.getElementById("reader");

const observadorEscaner = new MutationObserver(() => traducirEscaner());

if (contenedorReader) {

    observadorEscaner.observe(contenedorReader, {

        childList: true,

        subtree: true,

        characterData: true

    });

}


/* =================================
   INICIAR CÁMARA
================================= */

const scanner = new Html5QrcodeScanner(

    "reader",

    {

        fps: 10,

        qrbox: {

            width: 250,

            height: 250

        },

        rememberLastUsedCamera: true

    },

    false

);

scanner.render(

    onScanSuccess,

    onScanFailure

);

traducirEscaner();


/* =================================
   LIBERAR LA CÁMARA AL SALIR
================================= */

window.addEventListener("beforeunload", () => {

    scanner.clear().catch(() => {});

});