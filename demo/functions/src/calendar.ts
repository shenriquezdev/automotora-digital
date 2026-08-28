import { google } from "googleapis";

interface CredencialesCalendar {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  calendarId: string;
}

/**
 * Crea un evento en Google Calendar usando un refresh token obtenido una sola
 * vez de forma manual (ver demo/04-plan-de-configuracion.md, sección Calendar).
 * No implementamos el flujo OAuth completo porque, al ser una cuenta de Google
 * personal (no Workspace), no existe delegación de dominio disponible.
 */
export async function crearEventoCalendar(
  titulo: string,
  descripcion: string,
  inicio: Date,
  duracionMinutos: number,
  credenciales: CredencialesCalendar
): Promise<string> {
  const oauth2Client = new google.auth.OAuth2(credenciales.clientId, credenciales.clientSecret);
  oauth2Client.setCredentials({ refresh_token: credenciales.refreshToken });

  const calendar = google.calendar({ version: "v3", auth: oauth2Client });

  const fin = new Date(inicio.getTime() + duracionMinutos * 60_000);

  const evento = await calendar.events.insert({
    calendarId: credenciales.calendarId,
    requestBody: {
      summary: titulo,
      description: descripcion,
      start: { dateTime: inicio.toISOString(), timeZone: "America/Santiago" },
      end: { dateTime: fin.toISOString(), timeZone: "America/Santiago" },
    },
  });

  if (!evento.data.id) throw new Error("Google Calendar no devolvió un ID de evento.");
  return evento.data.id;
}
