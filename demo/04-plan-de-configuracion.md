# 4. Plan de Configuración Paso a Paso

Checklist de cuentas y credenciales a crear antes de empezar a programar. Todo con cuentas gratuitas.

## 4.1 Firebase / GCP

1. Crear proyecto en [Firebase Console](https://console.firebase.google.com) (ej. `automotora-demo`).
2. Habilitar plan **Blaze** (necesario para Cloud Functions/App Hosting) y configurar de inmediato una **alerta de presupuesto en 1 USD** en GCP Billing como red de seguridad.
3. Habilitar: Firebase Authentication (método Email/Password + Google), Firestore (modo nativo, región `southamerica-east1` o la más cercana disponible), Cloud Storage, Cloud Functions, Firebase App Hosting.
4. Generar credenciales de servicio (`serviceAccountKey`) solo para uso en Cloud Functions vía variables de entorno gestionadas por Firebase (no exponer en el repo).

## 4.2 Meta for Developers (WhatsApp)

1. Crear cuenta en [developers.facebook.com](https://developers.facebook.com) y una app de tipo "Business".
2. Agregar el producto **WhatsApp** a la app — Meta entrega automáticamente un número de prueba y hasta 5 slots de "destinatarios verificados".
3. Verificar los números de teléfono que se usarán durante la demo (el propio equipo + el contacto de la automotora si se quiere que prueben en vivo).
4. Obtener el **token de acceso temporal** (o generar uno de larga duración con una System User para no tener que renovarlo cada 24h).
5. Configurar el **webhook** apuntando a la URL pública de la Cloud Function que lo procesará, con el verify token correspondiente.

## 4.3 Google AI Studio (Gemini)

1. Entrar a [aistudio.google.com](https://aistudio.google.com) con una cuenta Google.
2. Generar una API key gratuita.
3. Revisar los límites de tasa (requests por minuto) del tier gratuito vigente para asegurarse de que alcanzan para la demo en vivo sin cortes.
4. Guardar la key en Secret Manager o como variable de entorno de la Cloud Function (nunca en el código fuente ni en el repo).

## 4.4 Google Calendar

1. Usar una cuenta Google de prueba dedicada para la "sucursal demo" (evita mezclar con cuentas personales).
2. Crear un proyecto OAuth en Google Cloud Console y habilitar la Google Calendar API.
3. Generar credenciales OAuth (o cuenta de servicio con acceso compartido al calendario de prueba).

## 4.5 Seed de datos

1. Escribir un script (`seed.ts` o similar) que pueble Firestore con los datos de ejemplo descritos en [03-datos-y-mocks.md](03-datos-y-mocks.md).
2. Ejecutarlo una vez contra el proyecto de Firebase antes de cada presentación importante (o dejarlo idempotente para poder re-ejecutarlo si se "ensucian" los datos durante pruebas).

## 4.6 Despliegue

1. Conectar el repositorio a Firebase App Hosting (despliegue automático en cada push a la rama principal del subproyecto demo).
2. Desplegar Cloud Functions vía Firebase CLI (`firebase deploy --only functions`).
3. Probar el flujo completo end-to-end al menos un día antes de cada demo en vivo: catálogo → cotizar por WhatsApp → respuesta del bot → aparece en CRM → agendar cita → aparece en Google Calendar → formulario "Compramos tu auto" → informe mock visible en CRM con registro de auditoría.

## 4.7 Riesgos a vigilar antes de una presentación en vivo

- El número de prueba de WhatsApp deja de funcionar si Meta detecta inactividad prolongada o si expira el token de acceso temporal — verificar el día anterior.
- Los límites de tasa gratuitos de Gemini pueden saturarse si varias personas prueban el bot al mismo tiempo durante la demo — tener un mensaje de respaldo si el bot tarda o falla.
- Firestore en capa gratuita tiene cuotas diarias de lectura/escritura — irrelevante para una demo puntual, pero vigilar si se deja la demo corriendo abierta al público por días.
