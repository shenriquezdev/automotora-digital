import { Suspense } from "react";
import AutoDetailContent from "./AutoDetailContent";

export default function AutoDetailPage() {
  return (
    <Suspense fallback={<p className="text-black/60 dark:text-white/60">Cargando…</p>}>
      <AutoDetailContent />
    </Suspense>
  );
}
