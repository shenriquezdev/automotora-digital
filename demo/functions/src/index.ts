import { initializeApp } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { onRequest, onCall, HttpsError } from "firebase-functions/v2/https";
import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { defineSecret } from "firebase-functions/params";
import { logger } from "firebase-functions/v2";

import { procesarMensajeEntrante } from "./bot";
import { extraerMensajeEntrante } from "./whatsapp";
import { enviarMensajeWhatsApp } from "./whatsapp";
import { generarInformeMock } from "./mockInforme";
import { crearEventoCalendar } from "./calendar";

initializeApp();
const db = getFirestore();

// --- Secretos (se cargan con `firebase functions:secrets:set NOMBRE`) ---
const WHATSAPP_TOKEN = defineSecret("WHATSAPP_TOKEN");
const WHATSAPP_PHONE_NUMBER_ID = defineSecret("WHATSAPP_PHONE_NUMBER_ID");
const WHATSAPP_VERIFY_TOKEN = defineSecret("WHATSAPP_VERIFY_TOKEN");
const GEMINI_API_KEY = defineSecret("GEMINI_API_KEY");
const GOOGLE_CALENDAR_CLIENT_ID = defineSecret("GOOGLE_CALENDAR_CLIENT_ID");
const GOOGLE_CALENDAR_CLIENT_SECRET = defineSecret("GOOGLE_CALENDAR_CLIENT_SECRET");
const GOOGLE_CALENDAR_REFRESH_TOKEN = defineSecret("GOOGLE_CALENDAR_REFRESH_TOKEN");
const GOOGLE_CALENDAR_ID = defineSecret("GOOGLE_CALENDAR_ID");

/**
 * Webhook de WhatsApp (Meta Cloud API). GET = verificación inicial del webhook.
 * POST = mensajes entrantes de clientes.
 */
export const whatsappWebhook = onRequest(
  { secrets: [WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_VERIFY_TOKEN, GEMINI_API_KEY] },
  async (req, res) => {
    if (req.method === "GET") {
      const modo = req.query["hub.mode"];
      const token = req.query["hub.verify_token"];
      const challenge = req.query["hub.challenge"];
      if (modo === "subscribe" && token === WHATSAPP_VERIFY_TOKEN.value()) {
        res.status(200).send(challenge);
      } else {
        res.sendStatus(403);
      }
      return;
    }

    if (req.method === "POST") {
      try {
        const mensaje = extraerMensajeEntrante(req.body);
        if (mensaje) {
          await procesarMensajeEntrante(db, mensaje.telefono, mensaje.texto, {
            whatsappToken: WHATSAPP_TOKEN.value(),
            whatsappPhoneNumberId: WHATSAPP_PHONE_NUMBER_ID.value(),
            geminiApiKey: GEMINI_API_KEY.value(),
          });
        }
      } catch (err) {
        logger.error("Error procesando mensaje entrante de WhatsApp", err);
      }
      // Meta espera un 200 rápido; los errores se registran pero no se reintenta el webhook.
      res.sendStatus(200);
      return;
    }

    res.sendStatus(405);
  }
);

/**
 * Callable que usa el CRM para que un vendedor responda una conversación.
 * Requiere que el usuario autenticado tenga rol "vendedor" o "admin" en Firestore.
 */
export const enviarMensajeHumano = onCall(
  { secrets: [WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID] },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "Debes iniciar sesión.");
    }
    const usuarioSnap = await db.collection("usuarios").doc(request.auth.uid).get();
    const rol = usuarioSnap.data()?.rol;
    if (rol !== "vendedor" && rol !== "admin") {
      throw new HttpsError("permission-denied", "Solo el personal de la automotora puede responder conversaciones.");
    }

    const { conversacionId, texto } = request.data as { conversacionId: string; texto: string };
    if (!conversacionId || !texto?.trim()) {
      throw new HttpsError("invalid-argument", "Falta conversacionId o texto.");
    }

    const conversacionRef = db.collection("conversaciones").doc(conversacionId);
    const conversacionSnap = await conversacionRef.get();
    if (!conversacionSnap.exists) {
      throw new HttpsError("not-found", "La conversación no existe.");
    }

    await enviarMensajeWhatsApp(
      conversacionSnap.data()!.telefonoCliente,
      texto,
      WHATSAPP_PHONE_NUMBER_ID.value(),
      WHATSAPP_TOKEN.value()
    );

    await conversacionRef.collection("mensajes").add({
      autor: `vendedor:${request.auth.uid}`,
      texto,
      timestamp: FieldValue.serverTimestamp(),
    });
    await conversacionRef.update({ ultimaActividad: FieldValue.serverTimestamp() });

    return { ok: true };
  }
);

/**
 * Al crear una solicitud de "Compramos tu auto", genera el informe mock
 * (multas, valor fiscal, permiso de circulación, Dicom) — solo si existe un
 * consentimiento válido asociado, como exige el flujo de cumplimiento legal.
 */
export const onSolicitudVentaAutoCreated = onDocumentCreated(
  "solicitudesVentaAuto/{solicitudId}",
  async (event) => {
    const snap = event.data;
    if (!snap) return;
    const solicitud = snap.data();

    if (!solicitud.consentimientoId) {
      await snap.ref.update({ estadoInforme: "error" });
      logger.warn(`Solicitud ${snap.id} sin consentimientoId, no se genera informe.`);
      return;
    }
    const consentimientoSnap = await db.collection("consentimientos").doc(solicitud.consentimientoId).get();
    if (!consentimientoSnap.exists) {
      await snap.ref.update({ estadoInforme: "error" });
      logger.warn(`Solicitud ${snap.id} referencia un consentimiento inexistente.`);
      return;
    }

    // Pequeña demora para que en la demo se vea "generando informe…" antes de completarse.
    await new Promise((r) => setTimeout(r, 2000));

    const informe = generarInformeMock(solicitud.patente, solicitud.anio);
    await snap.ref.update({
      informe,
      estadoInforme: "listo",
    });
  }
);

/**
 * Al agendar una cita desde la web, la sincroniza con el Google Calendar de
 * prueba de la sucursal (ver demo/04-plan-de-configuracion.md).
 */
export const onCitaCreada = onDocumentCreated(
  {
    document: "citas/{citaId}",
    secrets: [
      GOOGLE_CALENDAR_CLIENT_ID,
      GOOGLE_CALENDAR_CLIENT_SECRET,
      GOOGLE_CALENDAR_REFRESH_TOKEN,
      GOOGLE_CALENDAR_ID,
    ],
  },
  async (event) => {
    const snap = event.data;
    if (!snap) return;
    const cita = snap.data();

    try {
      const googleEventId = await crearEventoCalendar(
        `${cita.tipo === "test_drive" ? "Test drive" : "Visita"} — ${cita.nombreContacto}`,
        `Contacto: ${cita.nombreContacto} · Teléfono: ${cita.telefono}`,
        cita.fechaHora.toDate(),
        45,
        {
          clientId: GOOGLE_CALENDAR_CLIENT_ID.value(),
          clientSecret: GOOGLE_CALENDAR_CLIENT_SECRET.value(),
          refreshToken: GOOGLE_CALENDAR_REFRESH_TOKEN.value(),
          calendarId: GOOGLE_CALENDAR_ID.value(),
        }
      );
      await snap.ref.update({ googleEventId });
    } catch (err) {
      logger.error(`No se pudo sincronizar la cita ${snap.id} con Google Calendar`, err);
    }
  }
);
