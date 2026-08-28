const GRAPH_API_VERSION = "v21.0";

export async function enviarMensajeWhatsApp(
  telefonoDestino: string,
  texto: string,
  phoneNumberId: string,
  token: string
): Promise<void> {
  const url = `https://graph.facebook.com/${GRAPH_API_VERSION}/${phoneNumberId}/messages`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: telefonoDestino,
      type: "text",
      text: { body: texto },
    }),
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`Error enviando mensaje WhatsApp (${res.status}): ${errorBody}`);
  }
}

/**
 * Estructura mínima del payload que envía Meta al webhook. Ver:
 * https://developers.facebook.com/docs/whatsapp/cloud-api/webhooks
 */
export interface WhatsAppWebhookPayload {
  entry?: {
    changes?: {
      value?: {
        messages?: {
          from: string;
          text?: { body: string };
          type: string;
        }[];
      };
    }[];
  }[];
}

export function extraerMensajeEntrante(
  payload: WhatsAppWebhookPayload
): { telefono: string; texto: string } | null {
  const mensaje = payload.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
  if (!mensaje || mensaje.type !== "text" || !mensaje.text) return null;
  return { telefono: mensaje.from, texto: mensaje.text.body };
}
