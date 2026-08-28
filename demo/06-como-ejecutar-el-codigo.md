# 6. Cómo Ejecutar el Código

Este documento complementa [04-plan-de-configuracion.md](04-plan-de-configuracion.md) (que explica **qué cuentas crear**) con los comandos concretos para correr el código que ya está implementado en `web/`, `functions/` y `scripts/`.

## 6.1 Estructura del código

```
demo/
  web/         Next.js (App Router) — sitio público + CRM, exportado como sitio estático
  functions/   Cloud Functions (2ª gen) — webhook WhatsApp, bot con Gemini, informe mock, Calendar
  scripts/     Script de seed de datos de ejemplo
  firebase.json, firestore.rules, firestore.indexes.json, storage.rules, .firebaserc
```

## 6.2 Instalar dependencias

```bash
npm install -g firebase-tools   # si no lo tienes
cd demo/web && npm install
cd ../functions && npm install
cd ../scripts && npm install
```

## 6.3 Conectar el proyecto de Firebase

Después de crear el proyecto en Firebase Console (ver [04-plan-de-configuracion.md](04-plan-de-configuracion.md)):

```bash
cd demo
firebase login
firebase use --add   # selecciona tu proyecto, esto actualiza .firebaserc
```

## 6.4 Variables de entorno

```bash
cp web/.env.example web/.env.local        # completar con los datos del SDK web de Firebase
cp functions/.env.example functions/.env  # solo para el emulador local
```

Los valores de `web/.env.local` salen de **Firebase Console → Configuración del proyecto → Tus apps → SDK de configuración**.

## 6.5 Probar en local con los emuladores de Firebase (recomendado antes de gastar cuota real)

```bash
# Terminal 1: build de Cloud Functions en modo watch
cd demo/functions && npm run build:watch

# Terminal 2: emuladores (Auth, Firestore, Storage, Functions)
cd demo
firebase emulators:start
```

En `web/.env.local`, pon `NEXT_PUBLIC_USE_EMULATORS=true` y levanta el frontend:

```bash
cd demo/web
npm run dev
```

Abre `http://localhost:3000`. El bot de WhatsApp **no** se puede probar contra el emulador (Meta necesita una URL pública real para el webhook) — para probar el bot end-to-end hay que desplegar `functions` al proyecto real (ver 6.7) y usar el número de prueba de WhatsApp.

## 6.6 Poblar datos de ejemplo (seed)

Necesitas una **clave de cuenta de servicio**: Firebase Console → Configuración del proyecto → Cuentas de servicio → Generar nueva clave privada. Guárdala fuera del repositorio (o en una carpeta ya ignorada por git, ver `demo/.gitignore`).

```bash
cd demo/scripts
GOOGLE_APPLICATION_CREDENTIALS=/ruta/a/service-account.json npm run seed
```

Esto crea ~15 autos, leads, conversaciones, citas, dos solicitudes de "Compramos tu auto" ya con informe generado, y dos usuarios de personal:

- `admin@automotora-demo.cl` / `Demo1234!`
- `vendedor@automotora-demo.cl` / `Demo1234!`

Puedes re-ejecutar el script si necesitas restaurar los datos antes de una demo.

## 6.7 Configurar secretos y desplegar Cloud Functions

```bash
cd demo/functions
firebase functions:secrets:set WHATSAPP_TOKEN
firebase functions:secrets:set WHATSAPP_PHONE_NUMBER_ID
firebase functions:secrets:set WHATSAPP_VERIFY_TOKEN
firebase functions:secrets:set GEMINI_API_KEY
firebase functions:secrets:set GOOGLE_CALENDAR_CLIENT_ID
firebase functions:secrets:set GOOGLE_CALENDAR_CLIENT_SECRET
firebase functions:secrets:set GOOGLE_CALENDAR_REFRESH_TOKEN
firebase functions:secrets:set GOOGLE_CALENDAR_ID

npm run deploy
```

Después del deploy, copia la URL de `whatsappWebhook` que muestra la consola y configúrala en Meta for Developers → WhatsApp → Configuration → Webhook (usando el mismo valor que pusiste en `WHATSAPP_VERIFY_TOKEN`).

> Cómo obtener el `GOOGLE_CALENDAR_REFRESH_TOKEN`: la forma más rápida sin construir una pantalla de login propia es usar [Google OAuth Playground](https://developers.google.com/oauthplayground), autorizando el scope `https://www.googleapis.com/auth/calendar.events` con tu cuenta de Google de prueba, y usando tus propias credenciales OAuth (client ID/secret creadas en Google Cloud Console) en el ícono de configuración del Playground.

## 6.8 Desplegar reglas y build de producción del sitio

```bash
cd demo
firebase deploy --only firestore:rules,storage

cd web
npm run build      # genera web/out
cd ..
firebase deploy --only hosting
```

Firebase Hosting entregará una URL `https://<tu-proyecto>.web.app` lista para mostrar en la reunión de venta — ver el guion sugerido en [05-costos-y-guion.md](05-costos-y-guion.md).

## 6.9 Checklist antes de una demo en vivo

Ver [04-plan-de-configuracion.md §4.7](04-plan-de-configuracion.md#47-riesgos-a-vigilar-antes-de-una-presentación-en-vivo).
