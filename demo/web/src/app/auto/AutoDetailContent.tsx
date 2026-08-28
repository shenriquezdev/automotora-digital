"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Auto } from "@/lib/types";

const formatoCLP = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  maximumFractionDigits: 0,
});

function linkWhatsApp(auto: Auto) {
  const numero = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
  const texto = encodeURIComponent(
    `Hola, quiero cotizar el ${auto.marca} ${auto.modelo} ${auto.anio} (ref: ${auto.id}) que vi en la web.`
  );
  return `https://wa.me/${numero}?text=${texto}`;
}

export default function AutoDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [auto, setAuto] = useState<Auto | null | undefined>(undefined);

  useEffect(() => {
    if (!id) return;
    getDoc(doc(db, "autos", id)).then((snap) => {
      setAuto(snap.exists() ? ({ id: snap.id, ...(snap.data() as Omit<Auto, "id">) }) : null);
    });
  }, [id]);

  if (!id) return <p>Falta el parámetro ?id= en la URL.</p>;
  if (auto === undefined) return <p className="text-black/60 dark:text-white/60">Cargando…</p>;
  if (auto === null) return <p>No se encontró el auto.</p>;

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
      <div className="aspect-video overflow-hidden rounded-lg bg-black/5 dark:bg-white/5">
        {auto.fotos[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={auto.fotos[0]} alt={auto.modelo} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-black/40">Sin foto</div>
        )}
      </div>
      <div>
        <h1 className="text-2xl font-semibold">
          {auto.marca} {auto.modelo} {auto.version}
        </h1>
        <p className="mt-1 text-black/60 dark:text-white/60">
          {auto.anio} · {auto.kilometraje.toLocaleString("es-CL")} km
          {auto.combustible ? ` · ${auto.combustible}` : ""}
          {auto.transmision ? ` · ${auto.transmision}` : ""}
        </p>
        <p className="mt-4 text-3xl font-bold">{formatoCLP.format(auto.precio)}</p>
        <p className="mt-4 whitespace-pre-line">{auto.descripcion}</p>

        <a
          href={linkWhatsApp(auto)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-block rounded-md bg-green-600 px-4 py-2 font-medium text-white hover:bg-green-700"
        >
          Cotizar por WhatsApp
        </a>
      </div>
    </div>
  );
}
