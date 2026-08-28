# 3. Arquitectura Técnica (Google Cloud Platform)

## 3.1 Principios de diseño

- **Serverless-first**: minimizar administración de infraestructura y costos fijos (todo escala a cero cuando no hay tráfico).
- **Separación de responsabilidades**: sitio web, CRM y bot son aplicaciones independientes que comparten backend/datos vía APIs internas.
- **Seguridad por defecto**: el CRM nunca se expone públicamente sin autenticación fuerte; los datos sensibles se cifran y auditan.
- **Todo en una sola región de GCP** cercana a Chile (`southamerica-west1`, Santiago) para latencia y para facilitar el argumento de residencia de datos ante la Ley 21.719.

## 3.2 Diagrama de componentes (alto nivel)

```
                        ┌─────────────────────────┐
                        │        Usuarios          │
                        │  (clientes / público)     │
                        └────────────┬─────────────┘
                                     │ HTTPS
                        ┌────────────▼─────────────┐
                        │   Cloud Load Balancer +   │
                        │   Cloud Armor (WAF/DDoS)   │
                        └────────────┬─────────────┘
                                     │
                  ┌──────────────────┼───────────────────┐
                  │                  │                    │
        ┌─────────▼────────┐ ┌───────▼────────┐ ┌─────────▼─────────┐
        │  Cloud Run: Web   │ │ Cloud Run: API │ │  Cloud Run: CRM     │
        │  (Next.js SSR)    │ │  (backend REST)│ │  (Next.js, tras IAP)│
        └─────────┬────────┘ └───────┬────────┘ └─────────┬─────────┘
                  │                  │                     │
                  └──────────┬───────┴───────────┬─────────┘
                             │                   │
                  ┌──────────▼─────────┐  ┌──────▼───────────┐
                  │   Firestore         │  │   Cloud SQL       │
                  │ (chat en tiempo     │  │  (PostgreSQL:      │
                  │  real, sesiones)    │  │  inventario, leads,│
                  │                     │  │  usuarios, ventas) │
                  └─────────────────────┘  └───────────────────┘

        ┌────────────────────┐   ┌───────────────────────┐
        │  Cloud Run: Webhook │   │   Cloud Functions /    │
        │  WhatsApp (Meta     │──▶│   Cloud Run Jobs:       │
        │  Cloud API)         │   │   conectores a portales│
        └─────────┬───────────┘   │   (MercadoLibre, Meta, │
                  │                │   chileautos)          │
                  ▼                └───────────────────────┘
        ┌─────────────────────┐
        │   Vertex AI (Gemini) │
        │   NLU / generación    │
        └─────────────────────┘

  Transversales: Firebase Auth · Secret Manager · Cloud Storage (fotos autos)
  Pub/Sub (eventos entre módulos) · Cloud Logging/Monitoring · IAM (mínimo privilegio)
```

## 3.3 Stack tecnológico propuesto

| Capa | Tecnología | Justificación |
|------|-----------|----------------|
| Frontend Web + CRM | Next.js (React) + TypeScript | SSR para SEO del catálogo público, un solo framework para web y CRM reduce curva de aprendizaje y costo de desarrollo. |
| Backend API | Node.js (NestJS o Express) + TypeScript, sobre Cloud Run | Mismo lenguaje que el frontend, contenedores serverless con scale-to-zero. |
| Base de datos relacional | Cloud SQL for PostgreSQL | Inventario, leads, usuarios, ventas, auditoría: datos con relaciones fuertes e integridad transaccional (ej. no vender dos veces el mismo auto). |
| Base de datos en tiempo real | Firestore | Conversaciones de WhatsApp y estado de "conversación en vivo" en el CRM, por su soporte nativo de listeners en tiempo real. |
| Autenticación | Firebase Authentication / Identity Platform | Ya definido: capa gratuita amplia, roles custom vía Custom Claims. |
| Almacenamiento de archivos | Cloud Storage | Fotos de autos, fotos del formulario "Compramos tu auto". |
| IA conversacional | Vertex AI (Gemini) | Ya definido: integración nativa GCP, function calling para acciones (agendar cita, buscar auto en catálogo). |
| Mensajería WhatsApp | Meta Cloud API (oficial) | Ya definido. Webhook recibido en Cloud Run dedicado. |
| Colas / eventos internos | Pub/Sub | Desacopla, por ejemplo, "nuevo lead creado" → notificación a CRM + posible trigger de sincronización a portales. |
| Calendario | Google Calendar API | Ya definido, integrado con cuentas de Workspace/Gmail del personal. |
| Analítica / Marketing | Meta Pixel (cliente) + Conversions API (servidor) | Doble tracking para mayor precisión pese a bloqueadores de cookies/ITP. |
| Seguridad de acceso al CRM | Identity-Aware Proxy (IAP) | Capa adicional de verificación de identidad antes de llegar a la app CRM, además del login de la app. |
| Gestión de secretos | Secret Manager | Tokens de Meta, credenciales de Cloud SQL, claves de portales externos. |
| Observabilidad | Cloud Logging + Cloud Monitoring + Error Reporting | Trazabilidad y alertas (requisito también para incidentes de seguridad). |
| CI/CD | Cloud Build + Artifact Registry | Build y despliegue automático de contenedores a Cloud Run. |

## 3.4 Notas de diseño importantes

- **CRM detrás de IAP + roles internos**: doble candado, ya que ahí vive la información más sensible (Dicom, multas).
- **El bot NO tiene acceso directo a Cloud SQL de datos financieros**: solo puede leer catálogo (autos disponibles) y crear/consultar leads y citas. Cualquier dato Dicom/multas vive en una tabla separada con permisos IAM restringidos únicamente al backend del CRM.
- **Conectores de portales como microservicios independientes** (Cloud Run Jobs programados o accionados por Pub/Sub), de forma que si mañana cambia la API de un portal, no afecta al resto del sistema.
- **Multi-tenant listo pero no implementado**: el modelo de datos incluye `sucursal_id` desde el día 1 para no tener que migrar si la automotora abre una segunda sucursal.
