"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { addDoc, collection, doc, getDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth";
import type { SolicitudVentaAuto } from "@/lib/types";

const formatoCLP = new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 });

const RIESGO_LABEL = {
  sin_observaciones: "Sin observaciones",
  observaciones_menores: "Observaciones menores",
  observaciones_relevantes: "Observaciones relevantes",
};

export default function DetalleContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { usuario } = useAuth();
  const [solicitud, setSolicitud] = useState<SolicitudVentaAuto | null | undefined>(undefined);
  const registrado = useRef(false);

  useEffect(() => {
    if (!id) return;
    getDoc(doc(db, "solicitudesVentaAuto", id)).then((snap) => {
      setSolicitud(snap.exists() ? ({ id: snap.id, ...(snap.data() as Omit<SolicitudVentaAuto, "id">) }) : null);
    });
  }, [id]);

  // Registro de auditoría: se deja constancia de quién vio este informe (Dicom/multas) y cuándo.
  useEffect(() => {
    if (!id || !usuario || registrado.current) return;
    registrado.current = true;
    addDoc(collection(db, "registroAuditoria"), {
      usuarioId: usuario.uid,
      usuarioNombre: usuario.nombre,
      recurso: "solicitudesVentaAuto.informe",
      recursoId: id,
      accion: "lectura",
      timestamp: serverTimestamp(),
    });
  }, [id, usuario]);

  if (!id) return <p>Falta el parámetro ?id= en la URL.</p>;
  if (solicitud === undefined) return <p className="text-black/60 dark:text-white/60">Cargando…</p>;
  if (solicitud === null) return <p>No se encontró la solicitud.</p>;

  return (
    <div>
      <h1 className="mb-1 text-2xl font-semibold">
        {solicitud.marca} {solicitud.modelo} {solicitud.anio} — {solicitud.patente}
      </h1>
      <p className="mb-4 text-sm text-black/60 dark:text-white/60">
        {solicitud.kilometraje.toLocaleString("es-CL")} km · {solicitud.estadoGeneral}
      </p>

      {solicitud.estadoInforme === "pendiente" && (
        <p className="rounded border border-yellow-300 bg-yellow-50 p-3 text-sm text-yellow-800">
          El informe se está generando (Cloud Function `onSolicitudVentaAutoCreated`). Refresca en unos segundos.
        </p>
      )}
      {solicitud.estadoInforme === "error" && (
        <p className="rounded border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          Ocurrió un error al generar el informe. Revisa que exista un consentimiento válido asociado.
        </p>
      )}

      {solicitud.informe && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-black/10 p-4 dark:border-white/10">
            <p className="font-medium">Multas de tránsito (mock)</p>
            <p className="mt-1 text-2xl font-semibold">{solicitud.informe.multas.cantidad}</p>
            <ul className="mt-2 space-y-1 text-sm text-black/60 dark:text-white/60">
              {solicitud.informe.multas.detalle.map((m, i) => (
                <li key={i}>
                  {m.fecha} — {m.motivo} — {formatoCLP.format(m.monto)}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border border-black/10 p-4 dark:border-white/10">
            <p className="font-medium">Valor fiscal (mock)</p>
            <p className="mt-1 text-2xl font-semibold">{formatoCLP.format(solicitud.informe.valorFiscal.monto)}</p>
            <p className="text-sm text-black/60 dark:text-white/60">Tasación {solicitud.informe.valorFiscal.anio}</p>
          </div>
          <div className="rounded-lg border border-black/10 p-4 dark:border-white/10">
            <p className="font-medium">Permiso de circulación (mock)</p>
            <p className="mt-1 text-2xl font-semibold">
              {solicitud.informe.permisoCirculacion.estado === "al_dia" ? "Al día" : "Pendiente"}
            </p>
            <p className="text-sm text-black/60 dark:text-white/60">
              Vence: {solicitud.informe.permisoCirculacion.vencimiento}
            </p>
          </div>
          <div className="rounded-lg border border-black/10 p-4 dark:border-white/10">
            <p className="font-medium">Dicom (mock, requiere consentimiento)</p>
            <p className="mt-1 text-2xl font-semibold">{RIESGO_LABEL[solicitud.informe.dicom.nivelRiesgo]}</p>
            <p className="text-sm text-black/60 dark:text-white/60">{solicitud.informe.dicom.resumen}</p>
          </div>
        </div>
      )}

      <p className="mt-4 text-xs text-black/40 dark:text-white/40">
        Consentimiento asociado: {solicitud.consentimientoId} · Esta vista quedó registrada en el log de
        auditoría (registroAuditoria).
      </p>
    </div>
  );
}
