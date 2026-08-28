"use client";

import { useEffect, useState } from "react";
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { db, functions } from "@/lib/firebase";
import { useAuth } from "@/lib/auth";
import type { Conversacion, Mensaje } from "@/lib/types";

const ESTADO_LABEL: Record<Conversacion["estado"], string> = {
  bot: "Bot atendiendo",
  esperando_humano: "Requiere atención",
  atendido_por_humano: "Con vendedor",
};

const ESTADO_COLOR: Record<Conversacion["estado"], string> = {
  bot: "bg-blue-100 text-blue-800",
  esperando_humano: "bg-red-100 text-red-800",
  atendido_por_humano: "bg-green-100 text-green-800",
};

export default function ConversacionesPage() {
  const { usuario } = useAuth();
  const [conversaciones, setConversaciones] = useState<Conversacion[]>([]);
  const [seleccionadaId, setSeleccionadaId] = useState<string | null>(null);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "conversaciones"), orderBy("ultimaActividad", "desc"));
    return onSnapshot(q, (snap) => {
      const lista = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Conversacion, "id">) }));
      setConversaciones(lista);
      if (!seleccionadaId && lista.length > 0) setSeleccionadaId(lista[0].id);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!seleccionadaId) return;
    const q = query(
      collection(db, "conversaciones", seleccionadaId, "mensajes"),
      orderBy("timestamp", "asc")
    );
    return onSnapshot(q, (snap) => {
      setMensajes(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Mensaje, "id">) })));
    });
  }, [seleccionadaId]);

  const conversacionActiva = conversaciones.find((c) => c.id === seleccionadaId);

  async function tomarConversacion() {
    if (!seleccionadaId || !usuario) return;
    await updateDoc(doc(db, "conversaciones", seleccionadaId), {
      estado: "atendido_por_humano",
      vendedorAsignadoId: usuario.uid,
    });
  }

  async function devolverAlBot() {
    if (!seleccionadaId) return;
    await updateDoc(doc(db, "conversaciones", seleccionadaId), {
      estado: "bot",
      vendedorAsignadoId: null,
    });
  }

  async function enviarMensaje() {
    if (!seleccionadaId || !texto.trim()) return;
    setEnviando(true);
    try {
      // Esta Cloud Function envía el mensaje real por WhatsApp (Meta Cloud API)
      // y además lo persiste en la subcolección `mensajes` de Firestore.
      const enviar = httpsCallable(functions, "enviarMensajeHumano");
      await enviar({ conversacionId: seleccionadaId, texto });
      setTexto("");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="grid h-[70vh] grid-cols-1 gap-4 md:grid-cols-[280px_1fr]">
      <aside className="overflow-y-auto rounded-lg border border-black/10 dark:border-white/10">
        {conversaciones.length === 0 && (
          <p className="p-4 text-sm text-black/60 dark:text-white/60">
            Sin conversaciones todavía. Escribe al número de WhatsApp de prueba
            para generar una.
          </p>
        )}
        {conversaciones.map((c) => (
          <button
            key={c.id}
            onClick={() => setSeleccionadaId(c.id)}
            className={`block w-full border-b border-black/5 p-3 text-left text-sm hover:bg-black/5 dark:border-white/5 dark:hover:bg-white/5 ${
              c.id === seleccionadaId ? "bg-black/5 dark:bg-white/10" : ""
            }`}
          >
            <p className="font-medium">{c.telefonoCliente}</p>
            <span className={`mt-1 inline-block rounded px-1.5 py-0.5 text-xs ${ESTADO_COLOR[c.estado]}`}>
              {ESTADO_LABEL[c.estado]}
            </span>
          </button>
        ))}
      </aside>

      <section className="flex flex-col rounded-lg border border-black/10 dark:border-white/10">
        {!conversacionActiva ? (
          <p className="p-4 text-sm text-black/60 dark:text-white/60">
            Selecciona una conversación.
          </p>
        ) : (
          <>
            <div className="flex items-center justify-between border-b border-black/10 p-3 dark:border-white/10">
              <div>
                <p className="font-medium">{conversacionActiva.telefonoCliente}</p>
                <span className={`inline-block rounded px-1.5 py-0.5 text-xs ${ESTADO_COLOR[conversacionActiva.estado]}`}>
                  {ESTADO_LABEL[conversacionActiva.estado]}
                </span>
              </div>
              {conversacionActiva.estado === "atendido_por_humano" ? (
                <button onClick={devolverAlBot} className="rounded border border-black/20 px-3 py-1.5 text-sm dark:border-white/20">
                  Devolver al bot
                </button>
              ) : (
                <button onClick={tomarConversacion} className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700">
                  Tomar conversación
                </button>
              )}
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto p-3">
              {mensajes.map((m) => (
                <div
                  key={m.id}
                  className={`max-w-[75%] rounded-lg px-3 py-2 text-sm ${
                    m.autor === "cliente"
                      ? "bg-black/5 dark:bg-white/10"
                      : "ml-auto bg-blue-600 text-white"
                  }`}
                >
                  {m.texto}
                </div>
              ))}
              {mensajes.length === 0 && (
                <p className="text-sm text-black/60 dark:text-white/60">Sin mensajes aún.</p>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                enviarMensaje();
              }}
              className="flex gap-2 border-t border-black/10 p-3 dark:border-white/10"
            >
              <input
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                placeholder="Escribe una respuesta…"
                className="flex-1 rounded border border-black/20 px-3 py-2 text-sm dark:border-white/20 dark:bg-black"
              />
              <button
                type="submit"
                disabled={enviando}
                className="rounded bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
              >
                Enviar
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
