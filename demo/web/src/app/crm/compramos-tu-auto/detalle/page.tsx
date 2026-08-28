import { Suspense } from "react";
import DetalleContent from "./DetalleContent";

export default function DetalleSolicitudPage() {
  return (
    <Suspense fallback={<p className="text-black/60 dark:text-white/60">Cargando…</p>}>
      <DetalleContent />
    </Suspense>
  );
}
