# 5. Integraciones con Terceros

## 5.1 WhatsApp — Meta Cloud API (oficial)

- **Qué es**: API oficial de Meta para WhatsApp Business, sin intermediario.
- **Requisitos previos**: cuenta de Meta Business Manager verificada, número de teléfono dedicado, catálogo de plantillas de mensaje (`message templates`) aprobadas por Meta para mensajes iniciados por la empresa.
- **Flujo técnico**: webhook HTTPS (Cloud Run) recibe mensajes entrantes → se procesan con Vertex AI → respuesta enviada vía API REST de Meta.
- **Costo**: primeras 1,000 conversaciones/mes gratis (política de Meta sujeta a cambios); luego se cobra por conversación de 24h, con tarifas distintas para conversaciones iniciadas por el negocio (marketing/utility) vs. iniciadas por el cliente (service), variables por país.
- **Tiempo de activación real**: puede tomar 1-3 semanas por la verificación de negocio de Meta — se debe iniciar este trámite apenas se apruebe el proyecto.

## 5.2 IA conversacional — Vertex AI (Gemini)

- **Uso**: NLU del bot, generación de respuestas, extracción de intención (BOT-05), function calling para acciones (buscar auto, crear cita, crear lead).
- **Diseño de seguridad**: el modelo solo tiene acceso, vía function calling, a funciones controladas del backend (buscar_auto, crear_lead, agendar_cita) — nunca a la base de datos directamente, y ninguna función expone Dicom/multas/datos financieros.
- **Costo**: cobro por tokens de entrada/salida; capa gratuita mensual dentro de Vertex AI para volúmenes bajos, adecuada para el volumen estimado en este proyecto (ver documento de costos).

## 5.3 Google Calendar API

- **Uso**: sincronizar citas (`cita` en el modelo de datos) con el calendario real de cada vendedor/sucursal.
- **Requisito**: cuentas Google Workspace (o Gmail) para el personal, y un proyecto GCP con OAuth configurado (o cuenta de servicio con delegación de dominio si es Workspace).
- **Costo**: gratis dentro de los límites de cuota estándar de la API.

## 5.4 Meta Pixel + Conversions API

- **Uso**: medir conversiones de campañas publicitarias (leads, cotizaciones) para el dashboard del CRM (CRM-02).
- **Diseño**: Pixel del lado del cliente (JS en el sitio) + Conversions API del lado del servidor para no depender solo de cookies (mejor precisión ante bloqueadores/ITP de Safari).
- **Costo**: gratis (es parte de Meta Business Suite).

## 5.5 Portales de autos — Distribución de inventario

| Portal | ¿Tiene API pública? | Estrategia |
|--------|---------------------|------------|
| **MercadoLibre** | Sí — API REST oficial de publicación de vehículos (`/items`), requiere cuenta de vendedor y OAuth2. | Conector automático real: crear/actualizar/pausar publicaciones. |
| **Meta (Marketplace/Catálogo)** | Sí — vía Commerce Manager / Catalog API (subida de catálogo de vehículos como feed). | Conector automático real vía feed XML/CSV o API de catálogo. |
| **chileautos** (y portales similares locales) | Generalmente **no** ofrecen API pública para vendedores individuales/pymes — suele requerir acuerdo comercial directo o carga manual/CSV. | Se documenta como conector "manual/CSV" en esta fase: el CRM genera un archivo exportable y marca el estado como `manual` hasta que se confirme una vía de integración oficial con el portal. |

- **Diseño interno**: todos los conectores implementan la misma interfaz (`publicar(auto)`, `actualizar(auto)`, `despublicar(auto)`), para que agregar o quitar un portal no afecte el resto del sistema (ver [03-arquitectura-tecnica.md](03-arquitectura-tecnica.md)).

## 5.6 Compramos tu auto — Multas, valor fiscal, permiso de circulación, Dicom

**Estado en esta fase: simulado (mock).** No existe una API pública unificada y gratuita para estos datos en Chile; el acceso real implica:

| Dato | Fuente real | Naturaleza del acceso |
|------|-------------|------------------------|
| Multas de tránsito | Registro Nacional de Multas de Tránsito No Pagadas (Poder Judicial) / municipios | Consulta pública por patente existe en el sitio del Poder Judicial, pero no como API oficial estable para integración comercial masiva — normalmente se contrata a un agregador de datos vehiculares. |
| Valor fiscal / tasación | SII (tabla de tasación de vehículos) | Tabla publicada anualmente por el SII; se puede tabular internamente, no requiere contrato. |
| Permiso de circulación | Municipalidad correspondiente a la patente | No hay API nacional unificada; cada municipio gestiona su propio sistema. Requiere integración caso a caso o agregador privado. |
| Dicom / historial crediticio | Equifax Chile (u otro buró de crédito) | Requiere **contrato comercial B2B** + **consentimiento expreso del titular** por cada consulta (ver [06-seguridad-y-cumplimiento-legal.md](06-seguridad-y-cumplimiento-legal.md)). No es una API de autoservicio. |

**Decisión de diseño**: se construye la interfaz de "informe del vehículo/cliente" en el CRM (CRM-06) con datos de ejemplo realistas y la lógica de consentimiento ya implementada, de forma que conectar cualquiera de estas fuentes reales en el futuro sea solo cuestión de reemplazar el proveedor del dato, sin rediseñar el CRM. Esto se marca explícitamente como **Fase 2 comercial** en el [roadmap](08-roadmap-fases.md), condicionada a que la automotora gestione los contratos correspondientes.

## 5.7 Firebase Authentication

- Cubre login/registro del sitio web y el acceso del personal al CRM (con Custom Claims para roles).
- Costo: gratuito hasta 50,000 MAU (usuarios activos mensuales) en el plan estándar — muy por sobre el volumen esperado de este proyecto.
