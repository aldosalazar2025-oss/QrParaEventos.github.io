# Registro QR

Sistema de registro de invitados y control de asistencia mediante código QR, construido con HTML/CSS/JavaScript (módulos ES) y Firebase (Authentication + Firestore).

## Funcionalidades

- **Login** (`login.html`): acceso protegido con Firebase Authentication (correo y contraseña).
- **Dashboard** (`index.html`): estadísticas en tiempo real (total de invitados, ingresados, pendientes) y últimos ingresos.
- **Registrar** (`registrar.html`): alta de invitados con generación automática de código QR único y validación de DNI (8 dígitos, sin duplicados).
- **Escáner QR** (`scanner.html`): lectura de códigos QR con la cámara para marcar el ingreso del invitado.
- **Asistencia** (`asistencia.html`): listado, búsqueda, edición y eliminación de invitados.

## Estructura del proyecto

```
├── index.html          Dashboard
├── login.html           Inicio de sesión
├── registrar.html        Alta de invitados
├── scanner.html          Escáner QR
├── asistencia.html        Listado y gestión de invitados
├── css/
│   └── estilos.css
├── js/
│   ├── firebase.js       Configuración e inicialización de Firebase
│   ├── auth-guard.js      Protege las páginas y maneja el cierre de sesión
│   ├── login.js
│   ├── registro.js
│   ├── scanner.js
│   ├── asistencia.js
│   └── dashboard.js
├── firestore.rules        Reglas de seguridad de Firestore
└── firestore_indexes.json  Índices compuestos de Firestore
```

## Configuración inicial

1. Crear un proyecto en [Firebase Console](https://console.firebase.google.com).
2. Habilitar **Authentication → Método de acceso → Correo electrónico/contraseña**.
3. Crear al menos un usuario en **Authentication → Usuarios** con el correo y contraseña que usarán los organizadores.
4. Habilitar **Firestore Database**.
5. Desplegar `firestore.rules` (Firebase CLI: `firebase deploy --only firestore:rules`, o pegarlas manualmente en la consola).
6. Abrir `login.html` en el navegador e iniciar sesión con el usuario creado.

## Colección de Firestore

**`Invitados`**

| Campo | Tipo | Descripción |
|---|---|---|
| nombre | string | Nombres del invitado |
| apellido | string | Apellidos del invitado |
| dni | string | 8 dígitos numéricos, único |
| correo | string | Opcional |
| evento | string | Nombre del evento |
| institucion | string | Opcional |
| codigoQR | string | Código único generado al registrar (`INV-<timestamp>`) |
| estado | string | `"Pendiente"` o `"Ingresó"` |
| fechaRegistro | timestamp | Fecha de alta |
| horaIngreso | timestamp | Se agrega al escanear el QR |

## Seguridad

Las reglas de Firestore (`firestore.rules`) exigen sesión autenticada (`request.auth != null`) para leer o escribir la colección `Invitados`. Cualquier otra colección queda bloqueada por defecto.