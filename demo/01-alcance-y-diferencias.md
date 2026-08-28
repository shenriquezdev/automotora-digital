# 1. Alcance y Diferencias vs. Producción

## 1.1 Qué SÍ incluye el demo (funcional, de verdad)

- Login/Registro real con Firebase Auth.
- Catálogo de autos con filtros, ficha de detalle, fotos (datos de ejemplo, ~15-20 autos).
- Botón "Cotizar por WhatsApp" que abre una conversación real de WhatsApp (número de prueba de Meta).
- Bot de WhatsApp real respondiendo con Gemini: catálogo, agenda, guía del formulario "Compramos tu auto".
- Formulario "Compramos tu auto" completo, con generación de informe mock (multas, valor fiscal, permiso de circulación, Dicom) y flujo de consentimiento real (checkbox + registro con timestamp).
- Agendamiento real sincronizado con un Google Calendar de prueba.
- CRM funcional: dashboard con métricas (aunque con datos de ejemplo para Meta Pixel), bandeja de conversaciones de WhatsApp en tiempo real, gestión de inventario que refleja cambios en la web al instante, calendario de citas.
- Registro de auditoría real (quién vio un informe Dicom mock y cuándo) — importante para el discurso de cumplimiento legal ante la automotora.
- Roles básicos (admin/vendedor) en el CRM.

## 1.2 Qué se simplifica o mockea, y por qué

| Elemento | En producción | En el demo | Por qué |
|----------|----------------|------------|---------|
| Base de datos relacional | Cloud SQL (PostgreSQL) | Todo en Firestore | Cloud SQL no tiene capa gratuita real; Firestore sí. Se pierde algo de integridad transaccional, aceptable para una demo. |
| Multas, valor fiscal, permiso de circulación, Dicom | Mock igualmente (fase 2 comercial pendiente de contratos) | Mock idéntico | No cambia — ya estaba fuera de alcance en producción por depender de contratos externos. |
| MercadoLibre / Meta / chileautos | Conectores reales (ML y Meta) + manual (chileautos) | Los 3 simulados con un botón "Publicar" que solo cambia un estado en Firestore | Conectar APIs reales de portales requiere cuentas de vendedor propias de la automotora — no tiene sentido antes de que sea cliente. |
| Seguridad perimetral (Cloud Armor, IAP, Load Balancer dedicado) | Sí, activo | No se implementa | Tiene costo fijo mensual (~20-30 USD) que no se justifica para una demo de duración acotada; se reemplaza por reglas de seguridad de Firestore + verificación de rol en la app. |
| WhatsApp | Meta Cloud API en producción (verificado, sin límite de destinatarios) | Meta Cloud API en modo prueba (máx. 5 números verificados) | Evita el trámite de verificación de negocio (semanas) manteniendo el mismo código/integración. |
| IA | Vertex AI (Gemini, facturación GCP) | Gemini API gratuita (Google AI Studio) | Mismo modelo, $0 de costo, cambia solo la forma de autenticar la llamada al modelo. |
| Multi-sucursal | Soportado desde el modelo de datos | Una sola sucursal de ejemplo | Simplifica la demo sin perder la estructura de datos (el campo existe, solo no se usa). |
| Volumen de datos | Cientos de autos, miles de leads | ~15-20 autos, un puñado de leads/conversaciones de ejemplo | Es una demo, no una carga real. |

## 1.3 Qué NO se incluye en el demo (ni siquiera mockeado)

- Comparador de autos y simulador de crédito (quedan como "recomendado" a futuro, no bloquean la demo).
- Exportación de reportes a Excel/PDF.
- Cualquier procedimiento formal de derechos ARCO (se menciona en el discurso legal, no se implementa un flujo).

## 1.4 Mensaje clave para la presentación

Es importante dejar claro a la automotora que este demo usa **las mismas tecnologías base** que tendría el producto final (WhatsApp oficial, IA de Google, Firebase) — lo que cambia hacia producción es la capa de seguridad perimetral, la base de datos relacional para reportes más pesados, y activar las integraciones reales de portales y buró de crédito una vez haya contrato comercial. No es una maqueta desconectada: es el mismo producto, a menor escala y con datos de ejemplo.
