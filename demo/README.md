# Subproyecto Demo — Automotora Digital

Versión recortada y de **costo objetivo $0/mes** del proyecto documentado en [../docs/](../docs/), pensada para **presentar a la automotora** como prueba de concepto comercial antes de vender el proyecto real.

Regla de diseño: todo lo que se construya acá debe poder evolucionar hacia la arquitectura de producción sin reescrituras completas (mismo proveedor de auth, mismo modelo conceptual de datos, mismo proveedor de WhatsApp/IA), solo agregando lo que se sacrificó por costo (Cloud SQL, Cloud Armor/IAP, integraciones reales de Dicom/portales).

## Decisiones ya tomadas para el demo

| Aspecto | Decisión |
|---------|----------|
| WhatsApp | Meta Cloud API en **modo prueba** (número de test gratuito de Meta, hasta 5 destinatarios verificados) — es la API real, no una simulación |
| IA del bot | Gemini API vía Google AI Studio (API key gratuita, fuera de la facturación de GCP) |
| Base de datos | Todo en Firestore (sin Cloud SQL) para quedar 100% en capa gratuita |
| Hosting | Subdominio gratuito (Firebase App Hosting / Cloud Run), sin dominio propio por ahora |
| Autenticación | Firebase Authentication (igual que producción) |
| Calendario | Google Calendar API con una cuenta de Google de prueba |
| Portales (MercadoLibre/Meta/chileautos) | Simulados con datos estáticos, sin llamadas reales a esas APIs |
| Informes Dicom/multas/permiso circulación/valor fiscal | Generados con datos de ejemplo (mock determinístico), igual que en el diseño de producción |

## Índice de documentos

1. [Alcance y diferencias vs. producción](01-alcance-y-diferencias.md)
2. [Arquitectura del demo](02-arquitectura-demo.md)
3. [Datos y mocks](03-datos-y-mocks.md)
4. [Plan de configuración paso a paso](04-plan-de-configuracion.md)
5. [Costos y guion de presentación](05-costos-y-guion.md)
6. [Cómo ejecutar el código](06-como-ejecutar-el-codigo.md)

## Código

```
web/         Next.js (App Router, TypeScript, Tailwind) — sitio público + CRM
functions/   Cloud Functions (2ª gen) — webhook WhatsApp, bot con Gemini, informe mock, Calendar
scripts/     Script de seed de datos de ejemplo
firebase.json, firestore.rules, firestore.indexes.json, storage.rules, .firebaserc
```

Ver [06-como-ejecutar-el-codigo.md](06-como-ejecutar-el-codigo.md) para instalar, configurar y desplegar.

## Estado

✅ Especificación del demo
✅ Implementación del código (sitio web, CRM, Cloud Functions, reglas de seguridad, seed)
⬜ Cuentas reales creadas y desplegado en un proyecto de Firebase (paso siguiente, a cargo de quien lo presente)
