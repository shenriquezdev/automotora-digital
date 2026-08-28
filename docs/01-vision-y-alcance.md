# 1. Visión y Alcance

## 1.1 Objetivo

Diseñar e implementar una plataforma digital integral para una automotora chilena que:

- Le permita a clientes finales explorar el catálogo, cotizar por WhatsApp, vender su auto usado y agendar visitas/test drives sin fricción.
- Centralice toda la operación comercial (ventas, leads, inventario, conversaciones) en un único CRM interno.
- Automatice la atención inicial vía un bot de WhatsApp con IA, derivando a un humano cuando corresponda.
- Cumpla con la normativa chilena de protección de datos personales (Ley 21.719) y buenas prácticas de ciberseguridad, dado que se procesarán datos financieros y crediticios de clientes.

## 1.2 Módulos incluidos

### A. Sitio web público
- Login / Registro de usuarios
- Catálogo de autos (listado, ficha de detalle, filtros)
- Cotización vía WhatsApp (botón que abre conversación con contexto del auto)
- "Compramos tu auto": formulario de tasación/venta de vehículo usado
- Agendamiento de visitas / test drives

### B. CRM (acceso restringido a personal autorizado)
- Dashboard con métricas de ventas, leads y Meta Pixel
- Visualización en vivo de conversaciones de WhatsApp (incluye intervención del bot)
- Calendario de citas (sincronizado con Google Calendar)
- Gestión de inventario (autos, precios, descripciones, fotos) — refleja cambios en la web en tiempo real
- Módulo "Compramos tu auto": multas, valor fiscal, permiso de circulación, Dicom del cliente (mockeado en esta fase)
- Distribución de inventario a portales externos (MercadoLibre, chileautos, Meta) vía conectores

### C. Bot de WhatsApp con IA
- Atención y ventas de primer nivel, sin acceso a datos sensibles (financieros, crediticios, contraseñas)
- Visible en tiempo real dentro del CRM
- Escalamiento automático a un humano ante duda, reclamo o solicitud explícita

## 1.3 Fuera de alcance (por ahora)

- Pasarela de pago / cobro en línea (no se procesan transacciones de dinero en esta fase).
- Firma electrónica de contratos de compraventa (se puede evaluar en una fase posterior).
- Integración real con Dicom/Equifax, Registro Civil (multas) y Tesorería (permiso de circulación) — requiere contratos comerciales que la automotora debe gestionar; se deja la arquitectura lista para conectarlos.
- App móvil nativa (el sitio web debe ser responsive, pero no se construye una app separada).

## 1.4 Supuestos de escala

Se diseña asumiendo una automotora pequeña-mediana: 1 a 3 sucursales, catálogo de decenas a un par de cientos de autos, y un volumen de cientos a algunos miles de leads/conversaciones por mes. La arquitectura elegida (serverless en GCP) permite escalar hacia arriba sin rediseño si el negocio crece; ver [08-roadmap-fases.md](08-roadmap-fases.md).
