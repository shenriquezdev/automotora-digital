"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import Link from "next/link";
import { db } from "@/lib/firebase";
import type { SolicitudVentaAuto } from "@/lib/types";

const ESTADO_LABEL: Record<SolicitudVentaAuto["estadoInforme"], string> = {
  pendiente: "Generando informe…",
  listo: "Informe listo",
  error: "Error al generar informe",
};

export default function CompramosTuAutoListaPage() {
  const [solicitudes, setSolicitudes] = useState<SolicitudVentaAuto[]>([]);

  useEffect(() => {
    const q = query(collection(db, "solicitudesVentaAuto"), orderBy("creadoEn", "desc"));
    return onSnapshot(q, (snap) =>
      setSolicitudes(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SolicitudVentaAuto, "id">) })))
    );
  }, []);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Compramos tu auto</h1>
      <div className="overflow-x-auto rounded-lg border border-black/10 dark:border-white/10">
        <table className="w-full text-sm">
          <thead className="bg-black/5 text-left dark:bg-white/10">
            <tr>
              <th className="p-2">Patente</th>
              <th className="p-2">Vehículo</th>
              <th className="p-2">Estado informe</th>
              <th className="p-2" />
            </tr>
          </thead>
          <tbody>
            {solicitudes.map((s) => (
              <tr key={s.id} className="border-t border-black/5 dark:border-white/5">
                <td className="p-2 font-medium">{s.patente}</td>
                <td className="p-2">
                  {s.marca} {s.modelo} {s.anio}
                </td>
                <td className="p-2">{ESTADO_LABEL[s.estadoInforme]}</td>
                <td className="p-2">
                  <Link href={`/crm/compramos-tu-auto/detalle?id=${s.id}`} className="text-blue-600 hover:underline dark:text-blue-400">
                    Ver informe
                  </Link>
                </td>
              </tr>
            ))}
            {solicitudes.length === 0 && (
              <tr>
                <td colSpan={4} className="p-4 text-center text-black/60 dark:text-white/60">
                  No hay solicitudes todavía.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
