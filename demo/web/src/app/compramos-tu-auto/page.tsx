"use client";

import { useState, type FormEvent } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth";

const TEXTO_CONSENTIMIENTO_V1 =
  "Autorizo a Automotora Demo a consultar y tratar mis datos (incluyendo multas de tránsito, valor fiscal, " +
  "permiso de circulación e información comercial/Dicom del vehículo indicado) exclusivamente para efectos de " +
  "evaluar la compra de mi vehículo usado, conforme a la Ley 21.719 de Protección de Datos Personales.";

export default function CompramosTuAutoPage() {
  const { usuario } = useAuth();
  const [nombreContacto, setNombreContacto] = useState(usuario?.nombre ?? "");
  const [telefono, setTelefono] = useState(usuario?.telefono ?? "");
  const [patente, setPatente] = useState("");
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [anio, setAnio] = useState<number | "">("");
  const [kilometraje, setKilometraje] = useState<number | "">("");
  const [estadoGeneral, setEstadoGeneral] = useState("");
  const [consentimientoAceptado, setConsentimientoAceptado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!consentimientoAceptado) {
      setError("Debes aceptar el consentimiento para continuar.");
      return;
    }
    setError(null);
    setEnviando(true);
    try {
      const leadRef = await addDoc(collection(db, "leads"), {
        tipo: "venta_auto",
        origen: "web",
        nombreContacto,
        telefono,
        estado: "nuevo",
        creadoEn: serverTimestamp(),
      });

      const consentimientoRef = await addDoc(collection(db, "consentimientos"), {
        leadId: leadRef.id,
        tipo: "consulta_dicom",
        textoVersion: TEXTO_CONSENTIMIENTO_V1,
        aceptadoEn: serverTimestamp(),
      });

      await addDoc(collection(db, "solicitudesVentaAuto"), {
        leadId: leadRef.id,
        patente: patente.toUpperCase(),
        marca,
        modelo,
        anio: Number(anio),
        kilometraje: Number(kilometraje),
        estadoGeneral,
        fotos: [],
        consentimientoId: consentimientoRef.id,
        estadoInforme: "pendiente",
        creadoEn: serverTimestamp(),
      });

      setEnviado(true);
    } catch {
      setError("Ocurrió un error al enviar tu solicitud. Intenta nuevamente.");
    } finally {
      setEnviando(false);
    }
  }

  if (enviado) {
    return (
      <div className="mx-auto max-w-lg text-center">
        <h1 className="mb-2 text-2xl font-semibold">¡Solicitud recibida!</h1>
        <p className="text-black/70 dark:text-white/70">
          Nuestro equipo está evaluando tu vehículo. En breve un vendedor se
          pondrá en contacto contigo por WhatsApp o teléfono.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-1 text-2xl font-semibold">Compramos tu auto</h1>
      <p className="mb-4 text-sm text-black/60 dark:text-white/60">
        Cuéntanos sobre tu vehículo y te contactaremos con una oferta.
      </p>
      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <input required placeholder="Tu nombre" value={nombreContacto} onChange={(e) => setNombreContacto(e.target.value)} className="rounded border border-black/20 px-3 py-2 dark:border-white/20 dark:bg-black" />
        <input required placeholder="Teléfono de contacto" value={telefono} onChange={(e) => setTelefono(e.target.value)} className="rounded border border-black/20 px-3 py-2 dark:border-white/20 dark:bg-black" />
        <input required placeholder="Patente" value={patente} onChange={(e) => setPatente(e.target.value)} className="rounded border border-black/20 px-3 py-2 dark:border-white/20 dark:bg-black" />
        <div className="flex gap-3">
          <input required placeholder="Marca" value={marca} onChange={(e) => setMarca(e.target.value)} className="w-1/2 rounded border border-black/20 px-3 py-2 dark:border-white/20 dark:bg-black" />
          <input required placeholder="Modelo" value={modelo} onChange={(e) => setModelo(e.target.value)} className="w-1/2 rounded border border-black/20 px-3 py-2 dark:border-white/20 dark:bg-black" />
        </div>
        <div className="flex gap-3">
          <input required type="number" placeholder="Año" value={anio} onChange={(e) => setAnio(e.target.value === "" ? "" : Number(e.target.value))} className="w-1/2 rounded border border-black/20 px-3 py-2 dark:border-white/20 dark:bg-black" />
          <input required type="number" placeholder="Kilometraje" value={kilometraje} onChange={(e) => setKilometraje(e.target.value === "" ? "" : Number(e.target.value))} className="w-1/2 rounded border border-black/20 px-3 py-2 dark:border-white/20 dark:bg-black" />
        </div>
        <textarea required placeholder="Estado general del vehículo" value={estadoGeneral} onChange={(e) => setEstadoGeneral(e.target.value)} className="rounded border border-black/20 px-3 py-2 dark:border-white/20 dark:bg-black" rows={3} />

        <label className="flex items-start gap-2 text-xs text-black/70 dark:text-white/70">
          <input type="checkbox" checked={consentimientoAceptado} onChange={(e) => setConsentimientoAceptado(e.target.checked)} className="mt-0.5" />
          {TEXTO_CONSENTIMIENTO_V1}
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={enviando} className="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {enviando ? "Enviando…" : "Enviar solicitud"}
        </button>
      </form>
    </div>
  );
}
