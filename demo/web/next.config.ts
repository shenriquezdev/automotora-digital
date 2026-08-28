import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Exportamos como sitio estático: toda la data viene del Firebase Client SDK
  // (Auth/Firestore) desde el navegador, no necesitamos un servidor Next.js.
  // Esto permite desplegar en Firebase Hosting (capa gratuita) sin Cloud Functions.
  output: "export",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
