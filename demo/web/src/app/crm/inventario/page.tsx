"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Auto, EstadoAuto, EstadoPublicacion } from "@/lib/types";

const PORTALES = ["mercadolibre", "meta", "chileautos"] as const;

function togglePublicacion(estado: EstadoPublicacion): EstadoPublicacion {
  return estado === "publicado" ? "no_publicado" : "publicado";
}

export default function InventarioPage() {
  const [autos, setAutos] = useState<Auto[]>([]);
  const [mostrarForm, setMostrarForm] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "autos"), orderBy("creadoEn", "desc"));
    return onSnapshot(q, (snap) =>
      setAutos(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Auto, "id">) })))
    );
  }, []);

  async function actualizarCampo(id: string, campo: string, valor: unknown) {
    await updateDoc(doc(db, "autos", id), { [campo]: valor, actualizadoEn: serverTimestamp() });
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Inventario</h1>
        <button
          onClick={() => setMostrarForm((v) => !v)}
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          {mostrarForm ? "Cerrar" : "+ Agregar auto"}
        </button>
      </div>

      {mostrarForm && <FormularioNuevoAuto onCreado={() => setMostrarForm(false)} />}

      <div className="mt-4 overflow-x-auto rounded-lg border border-black/10 dark:border-white/10">
        <table className="w-full text-sm">
          <thead className="bg-black/5 text-left dark:bg-white/10">
            <tr>
              <th className="p-2">Auto</th>
              <th className="p-2">Precio</th>
              <th className="p-2">Estado</th>
              {PORTALES.map((p) => (
                <th key={p} className="p-2 capitalize">
                  {p}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {autos.map((auto) => (
              <tr key={auto.id} className="border-t border-black/5 dark:border-white/5">
                <td className="p-2">
                  {auto.marca} {auto.modelo} {auto.anio}
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    defaultValue={auto.precio}
                    onBlur={(e) => actualizarCampo(auto.id, "precio", Number(e.target.value))}
                    className="w-28 rounded border border-black/20 px-2 py-1 dark:border-white/20 dark:bg-black"
                  />
                </td>
                <td className="p-2">
                  <select
                    value={auto.estado}
                    onChange={(e) => actualizarCampo(auto.id, "estado", e.target.value as EstadoAuto)}
                    className="rounded border border-black/20 px-2 py-1 dark:border-white/20 dark:bg-black"
                  >
                    <option value="disponible">Disponible</option>
                    <option value="reservado">Reservado</option>
                    <option value="vendido">Vendido</option>
                  </select>
                </td>
                {PORTALES.map((portal) => (
                  <td key={portal} className="p-2">
                    <button
                      onClick={() =>
                        actualizarCampo(auto.id, `publicaciones.${portal}`, togglePublicacion(auto.publicaciones?.[portal] ?? "no_publicado"))
                      }
                      className={`rounded px-2 py-1 text-xs ${
                        auto.publicaciones?.[portal] === "publicado"
                          ? "bg-green-100 text-green-800"
                          : "bg-black/5 text-black/60 dark:bg-white/10 dark:text-white/60"
                      }`}
                      title="Integración simulada — en producción publica automáticamente vía API del portal"
                    >
                      {auto.publicaciones?.[portal] === "publicado" ? "Publicado" : "Publicar"}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FormularioNuevoAuto({ onCreado }: { onCreado: () => void }) {
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [anio, setAnio] = useState<number | "">("");
  const [precio, setPrecio] = useState<number | "">("");
  const [kilometraje, setKilometraje] = useState<number | "">("");
  const [descripcion, setDescripcion] = useState("");
  const [guardando, setGuardando] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setGuardando(true);
    try {
      await addDoc(collection(db, "autos"), {
        marca,
        modelo,
        anio: Number(anio),
        precio: Number(precio),
        kilometraje: Number(kilometraje),
        descripcion,
        estado: "disponible" as EstadoAuto,
        fotos: [],
        publicaciones: { mercadolibre: "no_publicado", meta: "no_publicado", chileautos: "no_publicado" },
        creadoEn: serverTimestamp(),
        actualizadoEn: serverTimestamp(),
      });
      onCreado();
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mb-4 grid grid-cols-2 gap-2 rounded-lg border border-black/10 p-4 dark:border-white/10 md:grid-cols-3">
      <input required placeholder="Marca" value={marca} onChange={(e) => setMarca(e.target.value)} className="rounded border border-black/20 px-2 py-1.5 text-sm dark:border-white/20 dark:bg-black" />
      <input required placeholder="Modelo" value={modelo} onChange={(e) => setModelo(e.target.value)} className="rounded border border-black/20 px-2 py-1.5 text-sm dark:border-white/20 dark:bg-black" />
      <input required type="number" placeholder="Año" value={anio} onChange={(e) => setAnio(e.target.value === "" ? "" : Number(e.target.value))} className="rounded border border-black/20 px-2 py-1.5 text-sm dark:border-white/20 dark:bg-black" />
      <input required type="number" placeholder="Precio" value={precio} onChange={(e) => setPrecio(e.target.value === "" ? "" : Number(e.target.value))} className="rounded border border-black/20 px-2 py-1.5 text-sm dark:border-white/20 dark:bg-black" />
      <input required type="number" placeholder="Kilometraje" value={kilometraje} onChange={(e) => setKilometraje(e.target.value === "" ? "" : Number(e.target.value))} className="rounded border border-black/20 px-2 py-1.5 text-sm dark:border-white/20 dark:bg-black" />
      <input placeholder="Descripción breve" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} className="rounded border border-black/20 px-2 py-1.5 text-sm dark:border-white/20 dark:bg-black" />
      <button type="submit" disabled={guardando} className="col-span-2 rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 md:col-span-3">
        {guardando ? "Guardando…" : "Guardar auto"}
      </button>
    </form>
  );
}
