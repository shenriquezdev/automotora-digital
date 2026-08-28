"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";

export default function Navbar() {
  const { usuario, firebaseUser, logout } = useAuth();
  const esStaff = usuario?.rol === "vendedor" || usuario?.rol === "admin";

  return (
    <header className="border-b border-black/10 dark:border-white/10">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="font-semibold">
          Automotora Demo
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/">Catálogo</Link>
          <Link href="/compramos-tu-auto">Compramos tu auto</Link>
          <Link href="/agendar">Agendar visita</Link>
          {esStaff && (
            <Link href="/crm" className="font-medium text-blue-600 dark:text-blue-400">
              CRM
            </Link>
          )}
          {firebaseUser ? (
            <button onClick={() => logout()} className="text-red-600 dark:text-red-400">
              Salir ({usuario?.nombre ?? firebaseUser.email})
            </button>
          ) : (
            <>
              <Link href="/login">Ingresar</Link>
              <Link href="/registro">Crear cuenta</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
