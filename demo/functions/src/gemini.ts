export interface TurnoConversacion {
  autor: "cliente" | "bot" | string;
  texto: string;
}

const MODELO = process.env.GEMINI_MODEL ?? "gemini-2.0-flash";

/**
 * Llama a la Gemini API (Google AI Studio, capa gratuita) para generar la
 * respuesta del bot. Si en el futuro se migra a Vertex AI, solo cambia esta
 * función (ver docs/08-roadmap-fases.md, Fase 5).
 */
export async function generarRespuestaBot(
  systemPrompt: string,
  historial: TurnoConversacion[],
  apiKey: string
): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODELO}:generateContent?key=${apiKey}`;

  const contents = historial.map((turno) => ({
    role: turno.autor === "cliente" ? "user" : "model",
    parts: [{ text: turno.texto }],
  }));

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: { maxOutputTokens: 300, temperature: 0.4 },
    }),
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`Error llamando a Gemini API (${res.status}): ${errorBody}`);
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };

  const texto = data.candidates?.[0]?.content?.parts?.[0]?.text;
  return texto?.trim() || "Disculpa, no pude procesar tu mensaje. ¿Puedes reformularlo?";
}
