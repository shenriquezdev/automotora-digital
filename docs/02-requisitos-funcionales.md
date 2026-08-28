# 2. Requisitos Funcionales

## 2.1 Sitio Web Pública

| ID | Requisito | Detalle |
|----|-----------|---------|
| WEB-01 | Login / Registro | Email + clave y opción Google (vía Firebase Auth). Verificación de email obligatoria. |
| WEB-02 | Catálogo de autos | Listado con filtros (marca, modelo, año, precio, kilometraje, combustible, transmisión). Ficha de detalle con galería de fotos, ficha técnica y estado. |
| WEB-03 | Cotizar por WhatsApp | Botón "Cotizar" en cada auto que abre WhatsApp con mensaje pre-cargado (`https://wa.me/...?text=...`) incluyendo referencia al auto, capturado luego por el bot. |
| WEB-04 | Compramos tu auto | Formulario: datos de contacto, patente, marca/modelo/año, kilometraje, estado general, fotos. Envía la solicitud al CRM como un lead de "venta" y dispara consulta (mock) de multas/Dicom/valor fiscal. |
| WEB-05 | Agendamiento | Selector de fecha/hora disponible (según Google Calendar del vendedor/sucursal) para visita o test drive. Confirmación por email/WhatsApp. |
| WEB-06 | Perfil de usuario | Ver mis cotizaciones, mis solicitudes de venta y mis citas agendadas. |
| WEB-07 (recomendado) | Comparador de autos | Comparar 2-3 autos lado a lado. |
| WEB-08 (recomendado) | Simulador de pie/crédito | Cálculo referencial (tasas configurables por el CRM), sin conexión real a un banco. |

## 2.2 CRM

| ID | Requisito | Detalle |
|----|-----------|---------|
| CRM-01 | Autenticación y roles | Acceso solo para personal autorizado. Roles: Administrador, Jefe de Ventas, Vendedor. Permisos diferenciados, especialmente sobre datos financieros/crediticios. |
| CRM-02 | Dashboard | KPIs de ventas (cerradas, en curso), leads por estado, rendimiento de campañas vía Meta Pixel/Conversions API, conversaciones activas del bot. |
| CRM-03 | Conversaciones WhatsApp | Vista tipo bandeja de entrada, en tiempo real, de todas las conversaciones gestionadas por el bot. Indicador de "requiere intervención humana". Permite que un vendedor tome el control de la conversación. |
| CRM-04 | Calendario | Vista de citas agendadas, sincronizada bidireccionalmente con Google Calendar. Notificación de nuevas citas. |
| CRM-05 | Gestión de inventario | CRUD de autos: precio, descripción, fotos, estado (disponible/reservado/vendido). Los cambios se reflejan de inmediato en el sitio web. |
| CRM-06 | Compramos tu auto (evaluación) | Vista de la solicitud del formulario web + panel de "informe del vehículo/cliente": multas, valor fiscal (SII), permiso de circulación, Dicom. **Mockeado en esta fase** con datos de ejemplo realistas; interfaz ya preparada para conectar APIs reales. |
| CRM-07 | Distribución de inventario | Publicar/despublicar un auto en portales externos (MercadoLibre, chileautos, Meta) desde un único panel, con estado de sincronización por portal. |
| CRM-08 | Registro de auditoría | Log de quién accedió a qué dato sensible (Dicom, multas) y cuándo — requisito legal, no opcional. |
| CRM-09 | Gestión de leads | Kanban o listado de leads con estado (nuevo, contactado, cotizado, cerrado, perdido), origen (web, WhatsApp, portal). |

## 2.3 Bot de WhatsApp

| ID | Requisito | Detalle |
|----|-----------|---------|
| BOT-01 | Atención automatizada | Responde consultas de catálogo, precios, disponibilidad, agenda visitas, y guía el proceso de "Compramos tu auto". |
| BOT-02 | Restricción de datos sensibles | No solicita ni almacena RUT completo, contraseñas, datos de tarjetas ni información crediticia dentro del chat. Cualquier dato sensible se recolecta vía formulario web seguro con enlace enviado por el bot. |
| BOT-03 | Visibilidad en CRM | Toda conversación es visible en tiempo real en el módulo CRM-03. |
| BOT-04 | Escalamiento a humano | Detecta (por palabras clave, sentimiento negativo, o solicitud explícita "quiero hablar con alguien") y notifica al vendedor asignado o disponible, pausando las respuestas automáticas hasta que el humano cierre la intervención. |
| BOT-05 | Etiquetado de intención | Clasifica cada conversación (cotización, venta de auto, soporte, reclamo) para alimentar el dashboard CRM-02. |
