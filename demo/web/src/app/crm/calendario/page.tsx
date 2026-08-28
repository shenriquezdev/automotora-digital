"use client";

import { useEffect, useState } from "react";
import { collection, doc, onSnapshot, orderBy, query, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Cita, EstadoCita } from "@/lib/types";

const ESTADO_LABEL: Record<EstadoCita, string> = {
  agendada: "Agendada",
  confirmada: "Confirmada",
  cancelada: "Cancelada",
  realizada: "Realizada",
};

export default function CalendarioPage() {
  const [citas, setCitas] = useState<Cita[]>([]);

  useEffect(() => {
    const q = query(collection(db, "citas"), orderBy("fechaHora", "asc"));
    return onSnapshot(q, (snap) =>
      setCitas(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Cita, "id">) })))
    );
  }, []);

  async function cambiarEstado(id: string, estado: EstadoCita) {
    await updateDoc(doc(db, "citas", id), { estado });
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Calendario de citas</h1>
      <p className="mb-4 text-sm text-black/60 dark:text-white/60">
        Las citas confirmadas aquí se sincronizan automáticamente con Google
        Calendar (columna &quot;Google Calendar&quot;) vía Cloud Function.
      </p>
      <div className="overflow-x-auto rounded-lg border border-black/10 dark:border-white/10">
        <table className="w-full text-sm">
          <thead className="bg-black/5 text-left dark:bg-white/10">
            <tr>
              <th className="p-2">Fecha</th>
              <th className="p-2">Contacto</th>
              <th className="p-2">Tipo</th>
              <th className="p-2">Estado</th>
              <th className="p-2">Google Calendar</th>
              <th className="p-2">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {citas.map((c) => (
              <tr key={c.id} className="border-t border-black/5 dark:border-white/5">
                <td className="p-2">{c.fechaHora?.toDate().toLocaleString("es-CL")}</td>
                <td className="p-2">
                  {c.nombreContacto}
                  <br />
                  <span className="text-black/50 dark:text-white/50">{c.telefono}</span>
                </td>
                <td className="p-2">{c.tipo === "visita" ? "Visita" : "Test drive"}</td>
                <td className="p-2">{ESTADO_LABEL[c.estado]}</td>
                <td className="p-2">
                  {c.googleEventId ? (
                    <span className="text-green-700 dark:text-green-400">Sincronizada</span>
                  ) : (
                    <span className="text-black/40">Pendiente</span>
                  )}
                </td>
                <td className="space-x-2 p-2">
                  {c.estado === "agendada" && (
                    <button onClick={() => cambiarEstado(c.id, "confirmada")} className="text-blue-600 hover:underline dark:text-blue-400">
                      Confirmar
                    </button>
                  )}
                  {c.estado !== "cancelada" && c.estado !== "realizada" && (
                    <button onClick={() => cambiarEstado(c.id, "cancelada")} className="text-red-600 hover:underline dark:text-red-400">
                      Cancelar
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {citas.length === 0 && (
              <tr>
                <td colSpan={6} className="p-4 text-center text-black/60 dark:text-white/60">
                  No hay citas agendadas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
