// Script de seed: puebla Firestore con datos de ejemplo para la demo.
// Uso: GOOGLE_APPLICATION_CREDENTIALS=./service-account.json node seed.mjs
// (ver ../04-plan-de-configuracion.md, sección "Seed de datos")

import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getFirestore, FieldValue, Timestamp } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const auth = getAuth();

// Misma lógica determinística que functions/src/mockInforme.ts y web/src/lib/mockInforme.ts
function hashPatente(patente) {
  const clean = patente.toUpperCase().replace(/[^A-Z0-9]/g, "");
  let hash = 0;
  for (let i = 0; i < clean.length; i++) hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
  return hash;
}
function generarInformeMock(patente, anioAuto) {
  const seed = hashPatente(patente);
  const cantidadMultas = seed % 3;
  const detalle = Array.from({ length: cantidadMultas }, (_, i) => ({
    fecha: `202${3 + (seed % 3)}-0${1 + ((seed + i) % 9)}-15`,
    monto: 40000 + ((seed + i * 7) % 8) * 10000,
    motivo: ["No portar documentos", "Exceso de velocidad", "Estacionamiento prohibido"][(seed + i) % 3],
  }));
  const valorFiscal = Math.max(2_000_000, 12_000_000 - (new Date().getFullYear() - anioAuto) * 900_000);
  const permisoAlDia = seed % 4 !== 0;
  const nivelRiesgo = seed % 5 === 0 ? "observaciones_relevantes" : seed % 2 === 0 ? "sin_observaciones" : "observaciones_menores";
  return {
    multas: { cantidad: cantidadMultas, detalle },
    valorFiscal: { monto: Math.round(valorFiscal / 10000) * 10000, anio: new Date().getFullYear() },
    permisoCirculacion: { estado: permisoAlDia ? "al_dia" : "pendiente", vencimiento: `202${5 + (seed % 2)}-03-31` },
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

async function crearUsuarioStaff(email, password, nombre, rol) {
  let user;
  try {
    user = await auth.getUserByEmail(email);
    console.log(`Usuario ${email} ya existe, se reutiliza.`);
  } catch {
    user = await auth.createUser({ email, password, displayName: nombre });
    console.log(`Usuario ${email} creado (password: ${password}).`);
  }
  await db.collection("usuarios").doc(user.uid).set(
    { nombre, email, rol, creadoEn: FieldValue.serverTimestamp() },
    { merge: true }
  );
  return user.uid;
}

const AUTOS = [
  { marca: "Toyota", modelo: "Yaris", anio: 2021, precio: 9990000, kilometraje: 32000, combustible: "Bencina", transmision: "Automática" },
  { marca: "Chevrolet", modelo: "Sail", anio: 2019, precio: 6490000, kilometraje: 58000, combustible: "Bencina", transmision: "Mecánica" },
  { marca: "Hyundai", modelo: "Tucson", anio: 2022, precio: 15990000, kilometraje: 21000, combustible: "Bencina", transmision: "Automática" },
  { marca: "Nissan", modelo: "Versa", anio: 2020, precio: 8290000, kilometraje: 41000, combustible: "Bencina", transmision: "Automática" },
  { marca: "Kia", modelo: "Sportage", anio: 2021, precio: 14290000, kilometraje: 29000, combustible: "Diésel", transmision: "Automática" },
  { marca: "Suzuki", modelo: "Swift", anio: 2018, precio: 6990000, kilometraje: 67000, combustible: "Bencina", transmision: "Mecánica" },
  { marca: "Toyota", modelo: "Corolla Cross", anio: 2023, precio: 17990000, kilometraje: 9000, combustible: "Híbrido", transmision: "Automática" },
  { marca: "Mazda", modelo: "3", anio: 2020, precio: 10990000, kilometraje: 38000, combustible: "Bencina", transmision: "Automática" },
  { marca: "Chevrolet", modelo: "Tracker", anio: 2022, precio: 12990000, kilometraje: 18000, combustible: "Bencina", transmision: "Automática" },
  { marca: "Peugeot", modelo: "208", anio: 2019, precio: 7490000, kilometraje: 52000, combustible: "Bencina", transmision: "Mecánica" },
  { marca: "Volkswagen", modelo: "Gol", anio: 2017, precio: 5490000, kilometraje: 78000, combustible: "Bencina", transmision: "Mecánica" },
  { marca: "Hyundai", modelo: "Accent", anio: 2021, precio: 8990000, kilometraje: 34000, combustible: "Bencina", transmision: "Automática" },
  { marca: "Ford", modelo: "Ranger", anio: 2020, precio: 18990000, kilometraje: 44000, combustible: "Diésel", transmision: "Mecánica" },
  { marca: "Toyota", modelo: "RAV4", anio: 2022, precio: 21990000, kilometraje: 15000, combustible: "Híbrido", transmision: "Automática" },
  { marca: "Kia", modelo: "Rio", anio: 2019, precio: 7290000, kilometraje: 49000, combustible: "Bencina", transmision: "Automática" },
];

async function seedAutos() {
  const idsCreados = [];
  for (const auto of AUTOS) {
    const ref = await db.collection("autos").add({
      ...auto,
      version: "",
      estado: "disponible",
      descripcion: `${auto.marca} ${auto.modelo} ${auto.anio} en excelente estado, mantenciones al día.`,
      fotos: [],
      publicaciones: { mercadolibre: "no_publicado", meta: "no_publicado", chileautos: "no_publicado" },
      creadoEn: FieldValue.serverTimestamp(),
      actualizadoEn: FieldValue.serverTimestamp(),
    });
    idsCreados.push(ref.id);
  }
  console.log(`${idsCreados.length} autos creados.`);
  return idsCreados;
}

async function seedLeads(autoIds) {
  const leads = [
    { tipo: "cotizacion", origen: "web", nombreContacto: "Camila Rojas", telefono: "+56911111111", estado: "nuevo", autoId: autoIds[0] },
    { tipo: "cotizacion", origen: "whatsapp", nombreContacto: "Felipe Soto", telefono: "+56922222222", estado: "contactado", autoId: autoIds[2] },
    { tipo: "venta_auto", origen: "web", nombreContacto: "Marcela Díaz", telefono: "+56933333333", estado: "cotizado" },
    { tipo: "cotizacion", origen: "web", nombreContacto: "Ignacio Pérez", telefono: "+56944444444", estado: "cerrado", autoId: autoIds[6] },
    { tipo: "soporte", origen: "whatsapp", nombreContacto: "Valentina Muñoz", telefono: "+56955555555", estado: "perdido" },
  ];
  for (const lead of leads) {
    await db.collection("leads").add({ ...lead, creadoEn: FieldValue.serverTimestamp() });
  }
  console.log(`${leads.length} leads creados.`);
}

async function seedSolicitudesVentaAuto() {
  const ejemplos = [
    { patente: "ABCD12", marca: "Toyota", modelo: "Corolla", anio: 2018, kilometraje: 65000, estadoGeneral: "Buen estado, un rayón menor en la puerta trasera." },
    { patente: "XYRT99", marca: "Chevrolet", modelo: "Spark", anio: 2016, kilometraje: 89000, estadoGeneral: "Estado regular, necesita mantención de frenos." },
  ];
  for (const ejemplo of ejemplos) {
    const leadRef = await db.collection("leads").add({
      tipo: "venta_auto",
      origen: "web",
      nombreContacto: "Cliente de ejemplo",
      telefono: "+56966666666",
      estado: "nuevo",
      creadoEn: FieldValue.serverTimestamp(),
    });
    const consentimientoRef = await db.collection("consentimientos").add({
      leadId: leadRef.id,
      tipo: "consulta_dicom",
      textoVersion: "Texto de consentimiento v1 (ver web/src/app/compramos-tu-auto/page.tsx)",
      aceptadoEn: FieldValue.serverTimestamp(),
    });
    await db.collection("solicitudesVentaAuto").add({
      leadId: leadRef.id,
      ...ejemplo,
      fotos: [],
      consentimientoId: consentimientoRef.id,
      estadoInforme: "listo",
      informe: generarInformeMock(ejemplo.patente, ejemplo.anio),
      creadoEn: FieldValue.serverTimestamp(),
    });
  }
  console.log(`${ejemplos.length} solicitudes de venta de auto (con informe ya generado) creadas.`);
}

async function seedConversaciones() {
  const conversaciones = [
    {
      id: "56911111111",
      estado: "bot",
      intencion: "cotizacion",
      mensajes: [
        { autor: "cliente", texto: "Hola, el Toyota Yaris 2021 todavía está disponible?" },
        { autor: "bot", texto: "¡Hola! Sí, el Toyota Yaris 2021 está disponible por $9.990.000. ¿Te gustaría agendar una visita o test drive?" },
      ],
    },
    {
      id: "56922222222",
      estado: "esperando_humano",
      intencion: "reclamo",
      mensajes: [
        { autor: "cliente", texto: "Fui a ver un auto y me dijeron que ya estaba vendido, quiero hablar con alguien" },
        { autor: "bot", texto: "Entiendo, en un momento un ejecutivo de nuestro equipo te va a contactar por este mismo chat. ¡Gracias por tu paciencia!" },
      ],
    },
  ];
  for (const conv of conversaciones) {
    const ref = db.collection("conversaciones").doc(conv.id);
    await ref.set({
      telefonoCliente: conv.id,
      estado: conv.estado,
      intencion: conv.intencion,
      ultimaActividad: FieldValue.serverTimestamp(),
    });
    for (const m of conv.mensajes) {
      await ref.collection("mensajes").add({ ...m, timestamp: FieldValue.serverTimestamp() });
    }
  }
  console.log(`${conversaciones.length} conversaciones de ejemplo creadas.`);
}

async function seedCitas() {
  const manana = new Date();
  manana.setDate(manana.getDate() + 1);
  manana.setHours(15, 0, 0, 0);

  await db.collection("citas").add({
    nombreContacto: "Camila Rojas",
    telefono: "+56911111111",
    tipo: "test_drive",
    estado: "agendada",
    fechaHora: Timestamp.fromDate(manana),
    creadoEn: FieldValue.serverTimestamp(),
  });
  console.log("1 cita de ejemplo creada (sin sincronizar a Calendar, eso lo hace la Cloud Function en producción).");
}

async function main() {
  console.log("Creando usuarios de personal (admin/vendedor)…");
  await crearUsuarioStaff("admin@automotora-demo.cl", "Demo1234!", "Admin Demo", "admin");
  await crearUsuarioStaff("vendedor@automotora-demo.cl", "Demo1234!", "Vendedor Demo", "vendedor");

  console.log("Creando autos…");
  const autoIds = await seedAutos();

  console.log("Creando leads…");
  await seedLeads(autoIds);

  console.log("Creando solicitudes de Compramos tu auto…");
  await seedSolicitudesVentaAuto();

  console.log("Creando conversaciones de ejemplo…");
  await seedConversaciones();

  console.log("Creando citas de ejemplo…");
  await seedCitas();

  console.log("\nListo. Usuarios de prueba:");
  console.log("  admin@automotora-demo.cl / Demo1234!");
  console.log("  vendedor@automotora-demo.cl / Demo1234!");
  process.exit(0);
}

main().catch((err) => {
  console.error("Error en el seed:", err);
  process.exit(1);
});
