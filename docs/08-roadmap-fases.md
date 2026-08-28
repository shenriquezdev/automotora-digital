# 8. Roadmap por Fases

## Fase 0 — Especificación (actual)
Documentos 1-8 de esta carpeta. Sin esto no se escribe código, según metodología SDD.

## Fase 1 — Subproyecto Demo (siguiente paso)
Versión recortada de costo mínimo/gratuito para presentar a la automotora como prueba de concepto comercial. Se documentará por separado en `demo/` con su propio alcance, stack simplificado y checklist de qué se deja fuera respecto al diseño de producción.

## Fase 2 — MVP de producción (Web + CRM base)
- Catálogo, login/registro, formulario "Compramos tu auto" (con datos mockeados), agendamiento.
- CRM: gestión de inventario, leads, calendario, dashboard básico.
- Infraestructura productiva en GCP según [03-arquitectura-tecnica.md](03-arquitectura-tecnica.md), sin bot todavía.

## Fase 3 — Bot de WhatsApp
- Activación de Meta Cloud API (iniciar verificación de negocio con antelación, ver [05-integraciones-terceros.md](05-integraciones-terceros.md)).
- Integración Vertex AI, function calling, visor de conversaciones en CRM, escalamiento a humano.

## Fase 4 — Distribución a portales
- Conectores reales a MercadoLibre y Meta Catalog.
- Definir con la automotora la vía de publicación en chileautos (manual/CSV o acuerdo comercial).

## Fase 5 — Integraciones financieras reales (comercial)
- Contratación por parte de la automotora de acceso a Dicom/Equifax y/o agregador de datos vehiculares (multas, permisos de circulación).
- Reemplazo de los mocks de `informe_dicom`, `informe_multas`, `informe_permiso_circulacion` por las integraciones reales, sin cambios estructurales al CRM.
- Validación legal formal del flujo de consentimiento con abogado especializado en Ley 21.719.

## Fase 6 — Escalamiento (si el negocio crece)
- Subir de tier en Cloud SQL, evaluar Cloud SQL read replicas si el reporting lo exige.
- Evaluar CDN adicional para catálogo si el tráfico crece significativamente.
- Multi-sucursal completo (ya soportado en el modelo de datos desde el día 1).
