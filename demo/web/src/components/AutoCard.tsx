import Link from "next/link";
import type { Auto } from "@/lib/types";

const formatoCLP = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  maximumFractionDigits: 0,
});

export default function AutoCard({ auto }: { auto: Auto }) {
  return (
    <Link
      href={`/auto?id=${auto.id}`}
      className="block overflow-hidden rounded-lg border border-black/10 transition hover:shadow-md dark:border-white/10"
    >
      <div className="flex aspect-video items-center justify-center bg-black/5 text-sm text-black/40 dark:bg-white/5 dark:text-white/40">
        {auto.fotos[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={auto.fotos[0]} alt={`${auto.marca} ${auto.modelo}`} className="h-full w-full object-cover" />
        ) : (
          "Sin foto"
        )}
      </div>
      <div className="p-3">
        <p className="font-medium">
          {auto.marca} {auto.modelo} {auto.version ?? ""}
        </p>
        <p className="text-sm text-black/60 dark:text-white/60">
          {auto.anio} · {auto.kilometraje.toLocaleString("es-CL")} km
        </p>
        <p className="mt-1 font-semibold">{formatoCLP.format(auto.precio)}</p>
        {auto.estado !== "disponible" && (
          <span className="mt-1 inline-block rounded bg-yellow-100 px-2 py-0.5 text-xs text-yellow-800">
            {auto.estado === "reservado" ? "Reservado" : "Vendido"}
          </span>
        )}
      </div>
    </Link>
  );
}
