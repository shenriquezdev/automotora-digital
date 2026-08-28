# 5. Costos y Guion de Presentación

## 5.1 Costo esperado

| Ítem | Costo |
|------|-------|
| Firebase App Hosting, Firestore, Auth, Storage, Functions | 0 USD (dentro de capa gratuita) |
| Gemini API (Google AI Studio) | 0 USD (dentro de capa gratuita) |
| Meta Cloud API (modo prueba) | 0 USD |
| Google Calendar API | 0 USD |
| Dominio | 0 USD (se usa subdominio `*.web.app`) |
| **Total estimado** | **0 USD/mes** |

**Único riesgo de costo**: superar la capa gratuita de Firestore/Functions por un uso inesperadamente alto (ej. la demo queda pública y recibe tráfico externo no planeado). Mitigación: alerta de presupuesto en 1 USD (ver [04-plan-de-configuracion.md](04-plan-de-configuracion.md)) y mantener la demo sin indexar en buscadores mientras no sea necesario.

## 5.2 Guion sugerido para la reunión de venta

Un recorrido de ~15-20 minutos que toca cada módulo en el orden en que un cliente real lo viviría:

1. **Catálogo (2 min)** — mostrar el sitio público, filtros, ficha de un auto.
2. **Cotizar por WhatsApp (3 min)** — hacer clic en "Cotizar", mostrar el mensaje real llegando a WhatsApp, y que el bot responde solo, citando datos del auto.
3. **CRM en vivo (3 min)** — cambiar a la pantalla del CRM y mostrar esa misma conversación apareciendo en tiempo real en la bandeja, con su etiqueta de intención.
4. **Escalar a humano (2 min)** — en el chat de WhatsApp, escribir algo como "quiero hablar con una persona" y mostrar cómo el CRM marca la conversación como "requiere intervención" y un vendedor puede tomarla.
5. **Compramos tu auto (3 min)** — llenar el formulario con una patente de ejemplo, mostrar el consentimiento explícito, y luego en el CRM mostrar el "informe" generado (multas, valor fiscal, permiso de circulación, Dicom) — buen momento para mencionar el registro de auditoría y el cumplimiento de la Ley 21.719.
6. **Agendamiento (2 min)** — agendar una visita desde la web y mostrar que aparece tanto en el CRM como en Google Calendar.
7. **Gestión de inventario y portales (2 min)** — cambiar el precio de un auto en el CRM y mostrar que se actualiza al instante en la web; mostrar el botón de "publicar" en MercadoLibre/Meta/chileautos aclarando que esa parte es una simulación hasta activar los contratos reales.
8. **Cierre (2 min)** — mostrar el dashboard con métricas, y explicar en una frase el camino hacia producción (seguridad reforzada, integraciones reales, escalamiento) apoyándose en [../docs/08-roadmap-fases.md](../docs/08-roadmap-fases.md).

## 5.3 Mensajes clave a reforzar durante la demo

- "Esto no es un mockup estático — el WhatsApp que están viendo es real, el mismo que usarían con sus clientes."
- "Los datos de multas/Dicom que ven ahora son de ejemplo a propósito, porque activarlos de verdad requiere que ustedes tengan un contrato directo con Equifax/Registro Civil — nosotros dejamos el sistema listo para conectarlo el día que decidan avanzar."
- "Todo queda registrado: quién vio qué dato sensible y cuándo — eso es parte de lo que exige la nueva ley de protección de datos."
