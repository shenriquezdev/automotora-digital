import type { Firestore } from "firebase-admin/firestore";
import { FieldValue } from "firebase-admin/firestore";
import { generarRespuestaBot, type TurnoConversacion } from "./gemini";
import { enviarMensajeWhatsApp } from "./whatsapp";

const PALABRAS_ESCALAMIENTO = [
  "hablar con alguien",
  "hablar con una persona",
  "quiero un humano",
  "un vendedor",
  "ejecutivo",
  "reclamo",
  "no me sirve el bot",
];

function detectarEscalamiento(texto: string): boolean {
  const t = texto.toLowerCase();
  return PALABRAS_ESCALAMIENTO.some((p) => t.includes(p));
}

function clasificarIntencion(texto: string): "cotizacion" | "venta_auto" | "soporte" {
  const t = texto.toLowerCase();
  if (t.includes("vend") || t.includes("tasar") || t.includes("compran mi auto")) return "venta_auto";
  if (t.includes("cotiz") || t.includes("precio") || t.includes("disponib")) return "cotizacion";
  return "soporte";
}

interface Secretos {
  whatsappToken: string;
  whatsappPhoneNumberId: string;
  geminiApiKey: string;
}

export async function procesarMensajeEntrante(
  db: Firestore,
  telefono: string,
  texto: string,
  secretos: Secretos
): Promise<void> {
  const conversacionRef = db.collection("conversaciones").doc(telefono);
  const conversacionSnap = await conversacionRef.get();

  const esNueva = !conversacionSnap.exists;
  const estadoActual = esNueva ? "bot" : conversacionSnap.data()?.estado;

  if (esNueva) {
    await conversacionRef.set({
      telefonoCliente: telefono,
      estado: "bot",
      intencion: clasificarIntencion(texto),
      ultimaActividad: FieldValue.serverTimestamp(),
    });
  } else {
    await conversacionRef.update({
      ultimaActividad: FieldValue.serverTimestamp(),
      intencion: clasificarIntencion(texto),
    });
  }

  await conversacionRef.collection("mensajes").add({
    autor: "cliente",
    texto,
    timestamp: FieldValue.serverTimestamp(),
  });

  // Si un vendedor ya tomó la conversación, el bot no responde automáticamente.
  if (estadoActual === "atendido_por_humano") {
    return;
  }

  if (detectarEscalamiento(texto)) {
    await conversacionRef.update({ estado: "esperando_humano" });
    const respuesta =
      "Entiendo, en un momento un ejecutivo de nuestro equipo te va a contactar por este mismo chat. ¡Gracias por tu paciencia!";
    await responder(db, conversacionRef, telefono, respuesta, secretos);
    return;
  }

  const autosSnap = await db
    .collection("autos")
    .where("estado", "==", "disponible")
    .limit(20)
    .get();
  const catalogo = autosSnap.docs
    .map((d) => {
      const a = d.data();
      return `- ${a.marca} ${a.modelo} ${a.anio}, ${a.kilometraje} km, $${a.precio} (ref: ${d.id})`;
    })
    .join("\n");

  const systemPrompt = `Eres el asistente virtual de ventas de "Automotora Demo", una automotora chilena.
Responde en español de Chile, de forma breve (máximo 3-4 líneas), cordial y directa.
Puedes: dar información del catálogo de autos disponible, ayudar a agendar una visita o test drive,
y explicar cómo funciona "Compramos tu auto".
NUNCA pidas ni proceses: RUT completo, contraseñas, datos de tarjetas de crédito, ni información
financiera o crediticia — para eso, indica que deben completar el formulario seguro en el sitio web.
Si el cliente quiere agendar una visita o vender su auto, indícale que puede hacerlo directamente
en la página web, en las secciones "Agendar visita" y "Compramos tu auto".

Catálogo de autos disponibles ahora mismo:
${catalogo || "(catálogo vacío por ahora)"}`;

  const mensajesSnap = await conversacionRef
    .collection("mensajes")
    .orderBy("timestamp", "asc")
    .limitToLast(10)
    .get();
  const historial: TurnoConversacion[] = mensajesSnap.docs.map((d) => ({
    autor: d.data().autor,
    texto: d.data().texto,
  }));

  const respuesta = await generarRespuestaBot(systemPrompt, historial, secretos.geminiApiKey);
  await responder(db, conversacionRef, telefono, respuesta, secretos);
}

async function responder(
  db: Firestore,
  conversacionRef: FirebaseFirestore.DocumentReference,
  telefono: string,
  texto: string,
  secretos: Secretos
): Promise<void> {
  await conversacionRef.collection("mensajes").add({
    autor: "bot",
    texto,
    timestamp: FieldValue.serverTimestamp(),
  });
  await enviarMensajeWhatsApp(telefono, texto, secretos.whatsappPhoneNumberId, secretos.whatsappToken);
}
