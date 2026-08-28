"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Auto, Conversacion, Lead } from "@/lib/types";

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-black/10 p-4 dark:border-white/10">
      <p className="text-sm text-black/60 dark:text-white/60">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}

export default function CrmDashboardPage() {
  const [autos, setAutos] = useState<Auto[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [conversaciones, setConversaciones] = useState<Conversacion[]>([]);

  useEffect(() => {
    const unsubAutos = onSnapshot(collection(db, "autos"), (snap) =>
      setAutos(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Auto, "id">) })))
    );
    const unsubLeads = onSnapshot(collection(db, "leads"), (snap) =>
      setLeads(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Lead, "id">) })))
    );
    const unsubConv = onSnapshot(collection(db, "conversaciones"), (snap) =>
      setConversaciones(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Conversacion, "id">) })))
    );
    return () => {
      unsubAutos();
      unsubLeads();
      unsubConv();
    };
  }, []);

  const disponibles = autos.filter((a) => a.estado === "disponible").length;
  const vendidos = autos.filter((a) => a.estado === "vendido").length;
  const leadsNuevos = leads.filter((l) => l.estado === "nuevo").length;
  const leadsCerrados = leads.filter((l) => l.estado === "cerrado").length;
  const conversacionesQueRequierenAtencion = conversaciones.filter(
    (c) => c.estado === "esperando_humano"
  ).length;

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Dashboard</h1>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        <StatCard label="Autos disponibles" value={disponibles} />
        <StatCard label="Autos vendidos" value={vendidos} />
        <StatCard label="Leads nuevos" value={leadsNuevos} />
        <StatCard label="Ventas cerradas" value={leadsCerrados} />
        <StatCard label="Conversaciones totales" value={conversaciones.length} />
        <StatCard
          label="Requieren atención humana"
          value={conversacionesQueRequierenAtencion}
        />
      </div>

      <div className="mt-8 rounded-lg border border-dashed border-black/20 p-4 text-sm text-black/60 dark:border-white/20 dark:text-white/60">
        <p className="font-medium text-black/80 dark:text-white/80">Meta Pixel / Conversions API</p>
        <p className="mt-1">
          Métricas de ejemplo — en producción este bloque se alimenta de
          eventos reales (ViewContent, Lead, Contact) enviados desde el
          sitio y el CRM vía Meta Conversions API.
        </p>
        <div className="mt-3 grid grid-cols-3 gap-4">
          <StatCard label="ViewContent (7d)" value={128} />
          <StatCard label="Leads por Meta Ads (7d)" value={9} />
          <StatCard label="Costo por lead (ejemplo)" value="$4.200" />
        </div>
      </div>
    </div>
  );
}
