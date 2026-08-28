"use client";

import { useState, type FormEvent } from "react";
import { Timestamp, addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth";
import type { TipoCita } from "@/lib/types";

export default function AgendarPage() {
  const { usuario } = useAuth();
  const [nombreContacto, setNombreContacto] = useState(usuario?.nombre ?? "");
  const [telefono, setTelefono] = useState(usuario?.telefono ?? "");
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  const [tipo, setTipo] = useState<TipoCita>("visita");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!fecha || !hora) {
      setError("Selecciona fecha y hora.");
      return;
    }
    setEnviando(true);
    try {
      const fechaHora = new Date(`${fecha}T${hora}:00`);
      await addDoc(collection(db, "citas"), {
        nombreContacto,
        telefono,
        tipo,
        estado: "agendada",
        fechaHora: Timestamp.fromDate(fechaHora),
        creadoEn: serverTimestamp(),
      });
      setEnviado(true);
    } catch {
      setError("No pudimos agendar la cita. Intenta nuevamente.");
    } finally {
      setEnviando(false);
    }
  }

  if (enviado) {
    return (
      <div className="mx-auto max-w-lg text-center">
        <h1 className="mb-2 text-2xl font-semibold">¡Cita agendada!</h1>
        <p className="text-black/70 dark:text-white/70">
          Te esperamos. Un vendedor confirmará el detalle por WhatsApp o
          teléfono, y la cita quedará reflejada en el calendario del equipo.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-4 text-2xl font-semibold">Agendar visita o test drive</h1>
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <input required placeholder="Tu nombre" value={nombreContacto} onChange={(e) => setNombreContacto(e.target.value)} className="rounded border border-black/20 px-3 py-2 dark:border-white/20 dark:bg-black" />
        <input required placeholder="Teléfono de contacto" value={telefono} onChange={(e) => setTelefono(e.target.value)} className="rounded border border-black/20 px-3 py-2 dark:border-white/20 dark:bg-black" />
        <select value={tipo} onChange={(e) => setTipo(e.target.value as TipoCita)} className="rounded border border-black/20 px-3 py-2 dark:border-white/20 dark:bg-black">
          <option value="visita">Visita a sucursal</option>
          <option value="test_drive">Test drive</option>
        </select>
        <div className="flex gap-3">
          <input required type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className="w-1/2 rounded border border-black/20 px-3 py-2 dark:border-white/20 dark:bg-black" />
          <input required type="time" value={hora} onChange={(e) => setHora(e.target.value)} className="w-1/2 rounded border border-black/20 px-3 py-2 dark:border-white/20 dark:bg-black" />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={enviando} className="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {enviando ? "Agendando…" : "Agendar"}
        </button>
      </form>
    </div>
  );
}
