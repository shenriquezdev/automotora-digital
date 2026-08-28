import type { Timestamp } from "firebase/firestore";

export type Rol = "cliente" | "vendedor" | "admin";

export interface Usuario {
  uid: string;
  nombre: string;
  email: string;
  telefono?: string;
  rol: Rol;
  creadoEn?: Timestamp;
}

export type EstadoAuto = "disponible" | "reservado" | "vendido";
export type EstadoPublicacion = "no_publicado" | "publicado" | "pendiente";

export interface Auto {
  id: string;
  marca: string;
  modelo: string;
  version?: string;
  anio: number;
  precio: number;
  kilometraje: number;
  combustible?: string;
  transmision?: string;
  estado: EstadoAuto;
  descripcion: string;
  fotos: string[];
  publicaciones: {
    mercadolibre: EstadoPublicacion;
    meta: EstadoPublicacion;
    chileautos: EstadoPublicacion;
  };
  creadoEn?: Timestamp;
  actualizadoEn?: Timestamp;
}

export type TipoLead = "cotizacion" | "venta_auto" | "soporte";
export type OrigenLead = "web" | "whatsapp";
export type EstadoLead = "nuevo" | "contactado" | "cotizado" | "cerrado" | "perdido";

export interface Lead {
  id: string;
  tipo: TipoLead;
  origen: OrigenLead;
  autoId?: string;
  nombreContacto: string;
  telefono: string;
  email?: string;
  estado: EstadoLead;
  vendedorAsignadoId?: string;
  creadoEn?: Timestamp;
}

export interface InformeVehiculo {
  multas: { cantidad: number; detalle: { fecha: string; monto: number; motivo: string }[] };
  valorFiscal: { monto: number; anio: number };
  permisoCirculacion: { estado: "al_dia" | "pendiente"; vencimiento: string };
  dicom: { nivelRiesgo: "sin_observaciones" | "observaciones_menores" | "observaciones_relevantes"; resumen: string };
  generadoEn?: Timestamp;
}

export interface SolicitudVentaAuto {
  id: string;
  leadId: string;
  patente: string;
  marca: string;
  modelo: string;
  anio: number;
  kilometraje: number;
  estadoGeneral: string;
  fotos: string[];
  consentimientoId: string;
  informe?: InformeVehiculo;
  estadoInforme: "pendiente" | "listo" | "error";
  creadoEn?: Timestamp;
}

export interface Consentimiento {
  id: string;
  leadId: string;
  tipo: "tratamiento_datos_generales" | "consulta_dicom";
  textoVersion: string;
  aceptadoEn: Timestamp;
}

export type TipoCita = "visita" | "test_drive";
export type EstadoCita = "agendada" | "confirmada" | "cancelada" | "realizada";

export interface Cita {
  id: string;
  leadId?: string;
  autoId?: string;
  nombreContacto: string;
  telefono: string;
  vendedorId?: string;
  fechaHora: Timestamp;
  tipo: TipoCita;
  estado: EstadoCita;
  googleEventId?: string;
  creadoEn?: Timestamp;
}

export type EstadoConversacion = "bot" | "esperando_humano" | "atendido_por_humano";

export interface Conversacion {
  id: string;
  telefonoCliente: string;
  leadId?: string;
  estado: EstadoConversacion;
  intencion?: TipoLead | "reclamo";
  ultimaActividad?: Timestamp;
}

export interface Mensaje {
  id: string;
  autor: "cliente" | "bot" | string;
  texto: string;
  timestamp?: Timestamp;
}

export interface RegistroAuditoria {
  id: string;
  usuarioId: string;
  usuarioNombre: string;
  recurso: string;
  recursoId: string;
  accion: "lectura" | "creacion" | "modificacion";
  timestamp?: Timestamp;
}
