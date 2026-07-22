import { db } from "./firebase.js";

import {
    collection,
    onSnapshot,
    deleteDoc,
    doc,
    updateDoc,
    addDoc,
    writeBatch
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


const tabla = document.getElementById("tablaInvitados");

const buscador = document.getElementById("buscar");


let listaInvitados = [];

let listaVisible = [];


/* ===========================
   OBTENER INVITADOS
=========================== */

onSnapshot(

    collection(db, "Invitados"),

    (snapshot) => {


        listaInvitados = [];


        snapshot.forEach((documento) => {


            listaInvitados.push({

                id: documento.id,

                ...documento.data()

            });


        });


        mostrarInvitados(listaInvitados);

    }

);


/* ===========================
   ESCAPAR HTML
   Evita que texto con < > & " ' rompa el
   render o inyecte HTML en la tabla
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

    if (!timestamp || !timestamp.toDate) return "Pendiente";

    return timestamp.toDate().toLocaleTimeString("es-PE", {

        hour: "2-digit",

        minute: "2-digit",

        second: "2-digit"

    });

}


/* ===========================
   MOSTRAR INVITADOS
=========================== */

function mostrarInvitados(lista) {


    listaVisible = lista;


    tabla.innerHTML = "";


    if (lista.length === 0) {


        tabla.innerHTML = `

            <tr>

                <td colspan="7"

                    class="text-center text-muted">

                    No se encontraron invitados

                </td>

            </tr>

        `;


        return;

    }


    lista.forEach((invitado) => {


        const fila = document.createElement("tr");


        fila.innerHTML = `

    <td>

        <div class="invitado-info">

            <strong>

                ${escapar(invitado.nombre)}

                ${escapar(invitado.apellido)}

            </strong>

        </div>

    </td>


    <td>

        <span class="dato-dni">

            ${escapar(invitado.dni)}

        </span>

    </td>


    <td>

        ${escapar(invitado.evento) || "No especificado"}

    </td>


    <td>

        ${

            invitado.estado === "Ingresó"

            ?

            `<span class="estado ingresado">

                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>

                Ingresó

            </span>`

            :

            `<span class="estado pendiente">

                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="9"></circle>
                    <polyline points="12 7 12 12 15 14"></polyline>
                </svg>

                Pendiente

            </span>`

        }

    </td>


    <td>

        <span class="hora">

            ${formatearHora(invitado.horaIngreso)}

        </span>

    </td>


    <td>

        <div class="qr-contenedor">

            <button

                class="btn-descargar-qr"

                onclick="descargarQR('${invitado.id}', '${invitado.codigoQR}')"

                title="Descargar QR">

                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 3v12"></path>
                    <path d="M7 10l5 5 5-5"></path>
                    <path d="M5 21h14"></path>
                </svg>

                Descargar

            </button>

            <div class="qr-marco">

                <div id="qr-${invitado.id}"></div>

            </div>

            <small>

                ${invitado.codigoQR}

            </small>

        </div>

    </td>


    <td>

        <div class="acciones">

            <button

                class="btn-editar"

                onclick="editar('${invitado.id}')"

                title="Editar invitado">

                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 20h9"></path>
                    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"></path>
                </svg>

            </button>


            <button

                class="btn-eliminar"

                onclick="eliminar('${invitado.id}')"

                title="Eliminar invitado">

                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 6h18"></path>
                    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                    <line x1="10" y1="11" x2="10" y2="17"></line>
                    <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>

            </button>

        </div>

    </td>

`;


        tabla.appendChild(fila);


        new QRCode(

            document.getElementById(

                `qr-${invitado.id}`

            ),

            {

                text: invitado.codigoQR,

                width: 80,

                height: 80

            }

        );

    });

}


/* ===========================
   EDITAR (abrir modal)
=========================== */

window.editar = (id) => {

    const invitado = listaInvitados.find(

        (item) => item.id === id

    );

    if (!invitado) return;


    document.getElementById("editarId").value =
        invitado.id;

    document.getElementById("editarNombre").value =
        invitado.nombre || "";

    document.getElementById("editarApellido").value =
        invitado.apellido || "";

    document.getElementById("editarDni").value =
        invitado.dni || "";

    document.getElementById("editarCorreo").value =
        invitado.correo || "";

    document.getElementById("editarEvento").value =
        invitado.evento || "";

    document.getElementById("editarInstitucion").value =
        invitado.institucion || "";


    const modal = new bootstrap.Modal(

        document.getElementById("modalEditar")

    );

    modal.show();

};

const formEditar = document.getElementById("formEditar");

formEditar.addEventListener(

    "submit",

    async (e) => {

        e.preventDefault();


        const id = document.getElementById(

            "editarId"

        ).value;


        const datosActualizados = {

            nombre: document.getElementById(

                "editarNombre"

            ).value.trim(),


            apellido: document.getElementById(

                "editarApellido"

            ).value.trim(),


            dni: document.getElementById(

                "editarDni"

            ).value.trim(),


            correo: document.getElementById(

                "editarCorreo"

            ).value.trim(),


            evento: document.getElementById(

                "editarEvento"

            ).value.trim(),


            institucion: document.getElementById(

                "editarInstitucion"

            ).value.trim()

        };


        try {


            await updateDoc(

                doc(db, "Invitados", id),

                datosActualizados

            );


            alert(

                "Invitado actualizado correctamente"

            );


            const modal = bootstrap.Modal

                .getInstance(

                    document.getElementById(

                        "modalEditar"

                    )

                );


            modal.hide();


        } catch (error) {


            console.error(error);


            alert(

                "Error al actualizar invitado"

            );

        }

    }

);


/* ===========================
   DESCARGAR QR
   Genera una imagen PNG del QR con un
   marco blanco (zona de silencio) alrededor.
   No modifica el QR mostrado en pantalla:
   se dibuja una copia en un canvas nuevo.
=========================== */

window.descargarQR = (id, codigo) => {

    const contenedor = document.getElementById(`qr-${id}`);

    if (!contenedor) return;


    const canvasOriginal = contenedor.querySelector("canvas");

    const imgOriginal = contenedor.querySelector("img");

    const origen = canvasOriginal || imgOriginal;

    if (!origen) return;


    // Tamaño de exportación en alta resolución (no el de pantalla)

    const tamanoQR = 480;

    const marco = Math.round(tamanoQR * 0.12);

    const exportCanvas = document.createElement("canvas");

    exportCanvas.width = tamanoQR + marco * 2;

    exportCanvas.height = tamanoQR + marco * 2;


    const ctx = exportCanvas.getContext("2d");


    // Fondo blanco (marco), sin afectar el QR en sí

    ctx.fillStyle = "#ffffff";

    ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);


    ctx.imageSmoothingEnabled = false;

    ctx.drawImage(origen, marco, marco, tamanoQR, tamanoQR);


    const enlace = document.createElement("a");

    enlace.download = `${codigo}.png`;

    enlace.href = exportCanvas.toDataURL("image/png");

    document.body.appendChild(enlace);

    enlace.click();

    enlace.remove();

};


/* ===========================
   BUSCADOR
=========================== */

buscador.addEventListener(

    "input",

    (e) => {


        const texto = e.target.value.toLowerCase();


        const filtrados = listaInvitados.filter(

            (invitado) => {


                const nombre =

                    `${invitado.nombre || ""}

                     ${invitado.apellido || ""}`

                    .toLowerCase();


                const dni =

                    (invitado.dni || "").toLowerCase();


                return (

                    nombre.includes(texto)

                    ||

                    dni.includes(texto)

                );

            }

        );


        mostrarInvitados(filtrados);

    }

);


/* ===========================
   ELIMINAR
=========================== */

window.eliminar = async (id) => {


    const confirmar = confirm(

        "¿Deseas eliminar este invitado?"

    );


    if (!confirmar) return;


    try {


        await deleteDoc(

            doc(db, "Invitados", id)

        );


        alert(

            "Invitado eliminado correctamente"

        );


    } catch (error) {


        console.error(error);


        alert(

            "Error al eliminar invitado"

        );

    }

};

/* ===========================
   EXPORTAR
   Usa listaVisible (respeta el
   filtro del buscador si hay uno)
=========================== */

function datosParaExportar() {

    return listaVisible.map((invitado) => ({

        "Nombre": `${invitado.nombre || ""} ${invitado.apellido || ""}`.trim(),

        "DNI": invitado.dni || "",

        "Correo": invitado.correo || "",

        "Evento": invitado.evento || "",

        "Institución": invitado.institucion || "",

        "Estado": invitado.estado || "Pendiente",

        "Hora de ingreso": formatearHora(invitado.horaIngreso),

        "Código QR": invitado.codigoQR || ""

    }));

}

function nombreArchivo(extension) {

    const ahora = new Date();

    const fecha = ahora.toISOString().slice(0, 10);

    return `invitados_${fecha}.${extension}`;

}


/* ===========================
   EXPORTAR A EXCEL
=========================== */

document.getElementById("btnExportarExcel").addEventListener(

    "click",

    () => {

        const datos = datosParaExportar();

        if (datos.length === 0) {

            alert("No hay invitados para exportar");

            return;

        }

        const hoja = XLSX.utils.json_to_sheet(datos);

        hoja["!cols"] = [
            { wch: 24 },
            { wch: 12 },
            { wch: 26 },
            { wch: 20 },
            { wch: 20 },
            { wch: 12 },
            { wch: 14 },
            { wch: 18 }
        ];

        const libro = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(libro, hoja, "Invitados");

        XLSX.writeFile(libro, nombreArchivo("xlsx"));

    }

);


/* ===========================
   EXPORTAR A PDF
=========================== */

document.getElementById("btnExportarPDF").addEventListener(

    "click",

    () => {

        const datos = datosParaExportar();

        if (datos.length === 0) {

            alert("No hay invitados para exportar");

            return;

        }

        const { jsPDF } = window.jspdf;

        const pdf = new jsPDF({ orientation: "landscape" });

        pdf.setFontSize(14);

        pdf.text("Lista de invitados", 14, 15);

        pdf.setFontSize(10);

        pdf.text(new Date().toLocaleString("es-PE"), 14, 21);

        pdf.autoTable({

            startY: 26,

            head: [[

                "Nombre",
                "DNI",
                "Correo",
                "Evento",
                "Institución",
                "Estado",
                "Hora de ingreso"

            ]],

            body: datos.map((fila) => [

                fila["Nombre"],
                fila["DNI"],
                fila["Correo"],
                fila["Evento"],
                fila["Institución"],
                fila["Estado"],
                fila["Hora de ingreso"]

            ]),

            styles: { fontSize: 8 },

            headStyles: { fillColor: [13, 110, 253] }

        });

        pdf.save(nombreArchivo("pdf"));

    }

);


/* ===========================
   IMPORTAR DESDE EXCEL
=========================== */

const btnImportarExcel = document.getElementById("btnImportarExcel");
const inputImportarExcel = document.getElementById("inputImportarExcel");

btnImportarExcel.addEventListener("click", () => {

    inputImportarExcel.click();

});

inputImportarExcel.addEventListener("change", async (evento) => {

    const archivo = evento.target.files[0];

    if (!archivo) return;

    btnImportarExcel.disabled = true;

    const textoOriginal = btnImportarExcel.innerHTML;

    btnImportarExcel.innerHTML =
        `<span class="spinner-border spinner-border-sm"></span> Importando...`;

    try {

        const datosArchivo = await archivo.arrayBuffer();

        const libro = XLSX.read(datosArchivo, { type: "array" });

        const primeraHoja = libro.Sheets[libro.SheetNames[0]];

        const filas = XLSX.utils.sheet_to_json(primeraHoja, { defval: "" });

        if (filas.length === 0) {

            alert("El archivo no contiene datos para importar");

            return;

        }

        // DNIs ya existentes en el sistema (para evitar duplicados)
        const dnisExistentes = new Set(
            listaInvitados.map((inv) => (inv.dni || "").trim())
        );

        let importados = 0;
        let duplicados = 0;
        let invalidos = 0;
        const detalleErrores = [];

        for (let i = 0; i < filas.length; i++) {

            const fila = filas[i];

            const numeroFila = i + 2; // +2: fila 1 es encabezado, base 1

            // Admite columnas separadas (Nombre/Apellido) o un solo
            // campo "Nombre" con nombre y apellido juntos
            let nombre = String(
                fila["Nombre"] ?? fila["nombre"] ?? ""
            ).trim();

            let apellido = String(
                fila["Apellido"] ?? fila["apellido"] ?? ""
            ).trim();

            if (!apellido && nombre.includes(" ")) {

                const partes = nombre.split(" ");

                nombre = partes.shift();

                apellido = partes.join(" ");

            }

            const dni = String(
                fila["DNI"] ?? fila["dni"] ?? ""
            ).trim();

            const correo = String(
                fila["Correo"] ?? fila["correo"] ?? ""
            ).trim();

            const eventoNombre = String(
                fila["Evento"] ?? fila["evento"] ?? ""
            ).trim();

            const institucion = String(
                fila["Institución"] ?? fila["Institucion"] ?? fila["institucion"] ?? ""
            ).trim();

            // Validaciones básicas: nombre y DNI de 8 dígitos son obligatorios
            if (!nombre) {

                invalidos++;

                detalleErrores.push(`Fila ${numeroFila}: falta el nombre`);

                continue;

            }

            if (!/^\d{8}$/.test(dni)) {

                invalidos++;

                detalleErrores.push(
                    `Fila ${numeroFila}: DNI "${dni}" no tiene 8 dígitos (tiene ${dni.length})`
                );

                continue;

            }

            if (dnisExistentes.has(dni)) {

                duplicados++;

                continue;

            }

            try {

                const codigoQR = "INV-" + Date.now() + i;

                await addDoc(collection(db, "Invitados"), {

                    nombre,
                    apellido,
                    dni,
                    correo,
                    evento: eventoNombre,
                    institucion,
                    codigoQR,
                    estado: "Pendiente",
                    fechaRegistro: new Date()

                });

                dnisExistentes.add(dni);

                importados++;

            } catch (error) {

                console.error(error);

                invalidos++;

                detalleErrores.push(
                    `Fila ${numeroFila}: error al guardar en la base de datos`
                );

            }

        }

        let mensaje =
            `Importación completa\n\n` +
            `Invitados importados: ${importados}\n` +
            `Duplicados (DNI ya existe): ${duplicados}\n` +
            `Filas inválidas u omitidas: ${invalidos}`;

        if (detalleErrores.length > 0) {

            const primeros = detalleErrores.slice(0, 10);

            mensaje += `\n\nDetalle:\n` + primeros.join("\n");

            if (detalleErrores.length > primeros.length) {

                mensaje += `\n...y ${detalleErrores.length - primeros.length} más`;

            }

        }

        alert(mensaje);

    } catch (error) {

        console.error(error);

        alert("Error al leer el archivo. Verifica que sea un Excel válido.");

    } finally {

        btnImportarExcel.disabled = false;

        btnImportarExcel.innerHTML = textoOriginal;

        inputImportarExcel.value = "";

    }

});


/* ===========================
   LINK DE AUTO-REGISTRO
   Genera un link público (registro-publico.html)
   donde cualquier invitado puede registrarse
   solo, sin necesidad de iniciar sesión,
   como si fuera una encuesta.
=========================== */

const modalLinkRegistroEl = document.getElementById("modalLinkRegistro");
const linkEventoNombre = document.getElementById("linkEventoNombre");
const linkGenerado = document.getElementById("linkGenerado");
const btnCopiarLink = document.getElementById("btnCopiarLink");

function generarLinkRegistro() {

    const base =
        window.location.origin +
        window.location.pathname.replace("asistencia.html", "registro-publico.html");

    const evento = linkEventoNombre.value.trim();

    if (evento) {

        linkGenerado.value = `${base}?evento=${encodeURIComponent(evento)}`;

    } else {

        linkGenerado.value = base;

    }

}

if (modalLinkRegistroEl) {

    // Genera (o regenera) el link cada vez que se abre el modal
    modalLinkRegistroEl.addEventListener("show.bs.modal", generarLinkRegistro);

}

if (linkEventoNombre) {

    linkEventoNombre.addEventListener("input", generarLinkRegistro);

}

if (btnCopiarLink) {

    btnCopiarLink.addEventListener("click", async () => {

        try {

            await navigator.clipboard.writeText(linkGenerado.value);

            const textoOriginal = btnCopiarLink.innerHTML;

            btnCopiarLink.innerHTML = `<i class="fa-solid fa-check"></i> Copiado`;

            setTimeout(() => {

                btnCopiarLink.innerHTML = textoOriginal;

            }, 2000);

        } catch (error) {

            console.error(error);

            // Alternativa por si el navegador bloquea el portapapeles
            linkGenerado.select();
            document.execCommand("copy");

            alert("Link copiado");

        }

    });

}


/* ===========================
   ELIMINAR TODOS LOS INVITADOS
=========================== */

const btnEliminarTodos = document.getElementById("btnEliminarTodos");

btnEliminarTodos.addEventListener("click", async () => {

    if (listaInvitados.length === 0) {

        alert("No hay invitados para eliminar");
        return;

    }

    const primeraConfirmacion = confirm(
        `¿Deseas eliminar a TODOS los invitados? ` +
        `Se eliminarán ${listaInvitados.length} registro(s) de forma permanente.`
    );

    if (!primeraConfirmacion) return;

    const textoEsperado = "ELIMINAR TODO";

    const segundaConfirmacion = prompt(
        `Esta acción no se puede deshacer.\n\n` +
        `Escribe "${textoEsperado}" para confirmar que deseas eliminar ` +
        `a todos los invitados.`
    );

    if (segundaConfirmacion !== textoEsperado) {

        alert("Operación cancelada. No se eliminó ningún invitado.");
        return;

    }

    const textoOriginal = btnEliminarTodos.innerHTML;

    btnEliminarTodos.disabled = true;

    btnEliminarTodos.innerHTML =
        `<span class="spinner-border spinner-border-sm"></span> Eliminando...`;

    try {

        // Firestore permite hasta 500 operaciones por lote (batch)
        const TAMANO_LOTE = 450;

        const idsAEliminar = listaInvitados.map((invitado) => invitado.id);

        for (let i = 0; i < idsAEliminar.length; i += TAMANO_LOTE) {

            const lote = writeBatch(db);

            const grupo = idsAEliminar.slice(i, i + TAMANO_LOTE);

            grupo.forEach((id) => {

                lote.delete(doc(db, "Invitados", id));

            });

            await lote.commit();

        }

        alert("Todos los invitados fueron eliminados correctamente");

    } catch (error) {

        console.error(error);

        alert("Ocurrió un error al eliminar a todos los invitados");

    } finally {

        btnEliminarTodos.disabled = false;

        btnEliminarTodos.innerHTML = textoOriginal;

    }

});