export interface InformeVehiculo {
  multas: { cantidad: number; detalle: { fecha: string; monto: number; motivo: string }[] };
  valorFiscal: { monto: number; anio: number };
  permisoCirculacion: { estado: "al_dia" | "pendiente"; vencimiento: string };
  dicom: {
    nivelRiesgo: "sin_observaciones" | "observaciones_menores" | "observaciones_relevantes";
    resumen: string;
  };
}

/**
 * Genera un informe determinístico a partir de la patente (misma patente -> mismo
 * resultado). NO es un dato real, ver docs/05-integraciones-terceros.md.
 *
 * Nota: esta lógica está duplicada intencionalmente en `web/src/lib/mockInforme.ts`
 * porque son dos paquetes npm desplegados por separado (Hosting vs Functions).
 */
export function generarInformeMock(patente: string, anioAuto: number): InformeVehiculo {
  const seed = hashPatente(patente);

  const cantidadMultas = seed % 3;
  const detalleMultas = Array.from({ length: cantidadMultas }, (_, i) => ({
    fecha: `202${3 + (seed % 3)}-0${1 + ((seed + i) % 9)}-15`,
    monto: 40000 + ((seed + i * 7) % 8) * 10000,
    motivo: ["No portar documentos", "Exceso de velocidad", "Estacionamiento prohibido"][(seed + i) % 3],
  }));

  const valorFiscal = Math.max(2_000_000, 12_000_000 - (new Date().getFullYear() - anioAuto) * 900_000);
  const permisoAlDia = seed % 4 !== 0;
  const nivelRiesgo =
    seed % 5 === 0
      ? "observaciones_relevantes"
      : seed % 2 === 0
        ? "sin_observaciones"
        : "observaciones_menores";

  return {
    multas: { cantidad: cantidadMultas, detalle: detalleMultas },
    valorFiscal: { monto: Math.round(valorFiscal / 10000) * 10000, anio: new Date().getFullYear() },
    permisoCirculacion: {
      estado: permisoAlDia ? "al_dia" : "pendiente",
      vencimiento: `202${5 + (seed % 2)}-03-31`,
    },
    dicom: {
      nivelRiesgo,
      resumen:
        nivelRiesgo === "sin_observaciones"
          ? "Sin observaciones comerciales vigentes."
          : nivelRiesgo === "observaciones_menores"
            ? "Observaciones menores, sin impacto significativo en la evaluación."
            : "Observaciones relevantes — se recomienda evaluación manual adicional.",
    },
  };
}

function hashPatente(patente: string): number {
  const clean = patente.toUpperCase().replace(/[^A-Z0-9]/g, "");
  let hash = 0;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
  }
  return hash;
}
