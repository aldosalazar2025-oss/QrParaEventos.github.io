import { db } from "./firebase.js";

import {

    collection,

    onSnapshot

} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


const invitadosRef = collection(db, "Invitados");


const totalInvitados = document.getElementById("totalInvitados");

const totalIngresos = document.getElementById("totalIngresos");

const totalPendientes = document.getElementById("totalPendientes");

const tablaIngresos = document.getElementById("tablaIngresos");

const barraRelleno = document.getElementById("barraAsistenciaRelleno");

const porcentajeTexto = document.getElementById("porcentajeAsistencia");

const detalleAsistencia = document.getElementById("detalleAsistencia");


/* ===========================
   ESCAPAR HTML
=========================== */

function escapar(texto) {

    const div = document.createElement("div");

    div.textContent = texto ?? "";

    return div.innerHTML;

}


/* ===========================
   FORMATEAR HORA EXACTA
=========================== */

function formatearHora(timestamp) {

    if (!timestamp || !timestamp.toDate) return "";

    return timestamp.toDate().toLocaleTimeString("es-PE", {

        hour: "2-digit",

        minute: "2-digit",

        second: "2-digit"

    });

}


onSnapshot(invitadosRef, (snapshot) => {


    let total = 0;

    let ingresaron = 0;

    let pendientes = 0;


    tablaIngresos.innerHTML = "";


    snapshot.forEach((documento) => {


        const invitado = documento.data();


        total++;


        if (invitado.estado === "Ingresó") {

            ingresaron++;

        } else {

            pendientes++;

        }


        if (invitado.estado === "Ingresó") {


            tablaIngresos.innerHTML += `

                <tr>

                    <td>

                        ${escapar(invitado.nombre)}

                        ${escapar(invitado.apellido)}

                    </td>

                    <td>

                        ${escapar(invitado.dni)}

                    </td>

                    <td>

                        <span class="ok">

                            Ingresó

                        </span>

                    </td>

                    <td>

                        ${formatearHora(invitado.horaIngreso)}

                    </td>

                </tr>

            `;

        }

    });


    totalInvitados.textContent = total;

    totalIngresos.textContent = ingresaron;

    totalPendientes.textContent = pendientes;


    const porcentaje = total > 0

        ? Math.round((ingresaron / total) * 100)

        : 0;

    barraRelleno.style.width = `${porcentaje}%`;

    porcentajeTexto.textContent = `${porcentaje}%`;

    detalleAsistencia.textContent =

        `${ingresaron} de ${total} invitados ingresaron`;


});