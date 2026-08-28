"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";

const LINKS = [
  { href: "/crm", label: "Dashboard" },
  { href: "/crm/conversaciones", label: "Conversaciones" },
  { href: "/crm/calendario", label: "Calendario" },
  { href: "/crm/inventario", label: "Inventario" },
  { href: "/crm/compramos-tu-auto", label: "Compramos tu auto" },
] as const;

export default function CrmLayout({ children }: { children: React.ReactNode }) {
  const { usuario, cargando } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const esStaff = usuario?.rol === "vendedor" || usuario?.rol === "admin";

  useEffect(() => {
    if (!cargando && !esStaff) {
      router.replace("/login");
    }
  }, [cargando, esStaff, router]);

  if (cargando) {
    return <p className="text-black/60 dark:text-white/60">Verificando acceso…</p>;
  }

  if (!esStaff) {
    return (
      <p className="text-red-600">
        Esta sección es solo para personal autorizado de la automotora.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6 md:flex-row">
      <aside className="shrink-0 md:w-48">
        <nav className="flex flex-row gap-2 overflow-x-auto md:flex-col">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`whitespace-nowrap rounded px-3 py-2 text-sm ${
                pathname === link.href
                  ? "bg-blue-600 text-white"
                  : "hover:bg-black/5 dark:hover:bg-white/10"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
