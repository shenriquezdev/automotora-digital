# Proyecto Automotora Digital — Documentación SDD

Este repositorio documenta, siguiendo metodología **Spec-Driven Development (SDD)**, el diseño de una plataforma digital para una automotora: sitio web público, CRM interno y bot de WhatsApp con IA.

El proyecto se desarrolla en dos ramas de trabajo:

1. **Especificación del proyecto real** (esta carpeta `docs/`): diseño completo como si fuera a implementarse en producción, hosteado en Google Cloud Platform, cumpliendo la Ley 21.719 y buenas prácticas de ciberseguridad, con estimación de costos reales.
2. **Subproyecto Demo** (carpeta `demo/`, a crear en la siguiente etapa): una versión recortada y de costo mínimo (idealmente $0) del mismo sistema, pensada para presentar a la automotora como prueba de concepto comercial.

## Índice de documentos

| # | Documento | Contenido |
|---|-----------|-----------|
| 1 | [Visión y alcance](docs/01-vision-y-alcance.md) | Objetivo del proyecto, módulos incluidos, decisiones clave ya tomadas |
| 2 | [Requisitos funcionales](docs/02-requisitos-funcionales.md) | Especificación detallada de Web, CRM y Bot WhatsApp |
| 3 | [Arquitectura técnica](docs/03-arquitectura-tecnica.md) | Diseño en GCP, diagrama de componentes, stack tecnológico |
| 4 | [Modelo de datos](docs/04-modelo-de-datos.md) | Entidades principales y relaciones |
| 5 | [Integraciones con terceros](docs/05-integraciones-terceros.md) | WhatsApp, IA, Calendar, portales de autos, Dicom/multas |
| 6 | [Seguridad y cumplimiento legal](docs/06-seguridad-y-cumplimiento-legal.md) | Ley 21.719, roles, cifrado, auditoría, retención de datos |
| 7 | [Costos estimados de producción](docs/07-costos-estimados-produccion.md) | Estimación mensual en GCP y proveedores externos |
| 8 | [Roadmap por fases](docs/08-roadmap-fases.md) | Orden de implementación sugerido |

## Estado actual

✅ Fase de especificación del proyecto real (documentos 1-8)
✅ Especificación del [subproyecto demo](demo/README.md) (costo objetivo: 0 USD/mes)
⬜ Implementación

## Decisiones de arquitectura ya acordadas

- **WhatsApp:** Meta Cloud API oficial (directa, sin intermediario BSP) para producción.
- **IA del bot:** Vertex AI / Gemini (Google Cloud), por integración nativa y costo.
- **Compramos tu auto (multas, Dicom, permiso circulación):** simulado/mockeado por ahora; integración real queda documentada como Fase 2 comercial, sujeta a contratos con proveedores (Equifax, etc.).
- **CRM:** construido a medida sobre GCP (no se parte de un CRM open-source).
- **Autenticación:** Firebase Authentication / Identity Platform.
- **Distribución a portales (MercadoLibre, chileautos, Meta):** se diseñan como conectores intercambiables; se documenta que MercadoLibre y Meta tienen API pública real, mientras que chileautos normalmente no la tiene y requeriría integración manual o acuerdo comercial.
- **Calendario/Agendamiento:** integración con Google Calendar API.
- **Escala de referencia:** automotora pequeña-mediana (1-3 sucursales, cientos de autos, miles de leads/mes), con indicaciones de cómo escalar si crece.
