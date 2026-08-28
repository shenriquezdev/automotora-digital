"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Auto } from "@/lib/types";
import AutoCard from "@/components/AutoCard";

export default function CatalogoPage() {
  const [autos, setAutos] = useState<Auto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [marca, setMarca] = useState("todas");
  const [precioMax, setPrecioMax] = useState<number | "">("");

  useEffect(() => {
    const q = query(collection(db, "autos"), orderBy("creadoEn", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setAutos(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Auto, "id">) })));
      setCargando(false);
    });
    return unsub;
  }, []);

  const marcas = useMemo(
    () => Array.from(new Set(autos.map((a) => a.marca))).sort(),
    [autos]
  );

  const autosFiltrados = autos.filter((a) => {
    if (marca !== "todas" && a.marca !== marca) return false;
    if (precioMax !== "" && a.precio > precioMax) return false;
    return true;
  });

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Catálogo de autos</h1>

      <div className="mb-6 flex flex-wrap gap-3">
        <select
          value={marca}
          onChange={(e) => setMarca(e.target.value)}
          className="rounded border border-black/20 px-3 py-1.5 text-sm dark:border-white/20 dark:bg-black"
        >
          <option value="todas">Todas las marcas</option>
          {marcas.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <input
          type="number"
          placeholder="Precio máximo"
          value={precioMax}
          onChange={(e) => setPrecioMax(e.target.value === "" ? "" : Number(e.target.value))}
          className="w-40 rounded border border-black/20 px-3 py-1.5 text-sm dark:border-white/20 dark:bg-black"
        />
      </div>

      {cargando ? (
        <p className="text-black/60 dark:text-white/60">Cargando catálogo…</p>
      ) : autosFiltrados.length === 0 ? (
        <p className="text-black/60 dark:text-white/60">
          No hay autos que coincidan con el filtro. Si esto es un proyecto recién
          creado, ejecuta el script de seed (ver demo/04-plan-de-configuracion.md).
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {autosFiltrados.map((auto) => (
            <AutoCard key={auto.id} auto={auto} />
          ))}
        </div>
      )}
    </div>
  );
}
