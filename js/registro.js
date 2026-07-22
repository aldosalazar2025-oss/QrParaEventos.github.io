import { db } from "./firebase.js";

import {

collection,

addDoc,

query,

where,

getDocs

}

from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const formulario=document.getElementById("formRegistro");

formulario.addEventListener("submit",guardar);

async function guardar(e){

e.preventDefault();

const nombre=document.getElementById("nombre").value.trim();

const apellido=document.getElementById("apellido").value.trim();

const dni=document.getElementById("dni").value.trim();

const correo=document.getElementById("correo").value.trim();

const evento=document.getElementById("evento").value.trim();

const institucion=document.getElementById("institucion").value.trim();

// Validar formato de DNI (8 dígitos numéricos)

if(!/^\d{8}$/.test(dni)){

alert("El DNI debe tener 8 dígitos numéricos");

return;

}

const botonGuardar = formulario.querySelector("button[type=submit]");

botonGuardar.disabled = true;

try{

// Verificar que el DNI no esté registrado ya

const invitadosRef = collection(db,"Invitados");

const consultaDni = query(invitadosRef, where("dni","==",dni));

const resultadoDni = await getDocs(consultaDni);

if(!resultadoDni.empty){

alert("Ya existe un invitado registrado con ese DNI");

botonGuardar.disabled = false;

return;

}

// Generar código QR único

const codigoQR="INV-"+Date.now();

await addDoc(collection(db,"Invitados"),{

nombre,

apellido,

dni,

correo,

evento,

institucion,

codigoQR,

estado:"Pendiente",

fechaRegistro:new Date()

});

alert("Invitado registrado correctamente");

formulario.reset();

}catch(error){

console.log(error);

alert("Error al guardar");

}finally{

botonGuardar.disabled = false;

}

}