# 2. Arquitectura del Demo

## 2.1 Diagrama

```
                    ┌───────────────────────┐
                    │      Usuarios/Demo      │
                    └───────────┬────────────┘
                                │ HTTPS
                 ┌──────────────▼───────────────┐
                 │   Firebase App Hosting          │
                 │   (Next.js: Web pública + CRM)  │
                 │   *.web.app (gratis)            │
                 └──────────────┬───────────────┘
                                │
              ┌─────────────────┼─────────────────┐
              │                 │                  │
   ┌──────────▼─────────┐ ┌─────▼──────┐  ┌────────▼─────────┐
   │ Firebase Auth        │ │ Firestore  │  │ Cloud Functions    │
   │ (login/roles)         │ │ (todos los │  │ (webhook WhatsApp, │
   │                       │ │  datos)    │  │  lógica del bot)   │
   └───────────────────────┘ └─────┬──────┘  └────────┬──────────┘
                                    │                  │
                                    │        ┌─────────▼─────────┐
                                    │        │  Gemini API         │
                                    │        │  (Google AI Studio,  │
                                    │        │  gratis)             │
                                    │        └──────────────────────┘
                                    │
                          ┌─────────▼──────────┐
                          │  Meta Cloud API      │
                          │  (modo prueba,        │
                          │   WhatsApp real)      │
                          └───────────────────────┘

   Transversal: Google Calendar API (cuenta de prueba) · Cloud Storage (fotos, capa gratuita)
```

## 2.2 Stack técnico

| Capa | Tecnología | Costo |
|------|-----------|-------|
| Frontend Web + CRM | Next.js sobre **Firebase App Hosting** | Gratis (capa Spark/Blaze con uso bajo cubierto por el free tier) |
| Backend del bot / webhook | **Cloud Functions (2ª gen)** | Gratis hasta 2M invocaciones/mes |
| Base de datos | **Firestore** (Modo Nativo) | Gratis hasta 1 GiB almacenado y cuotas diarias generosas de lectura/escritura |
| Autenticación | **Firebase Authentication** | Gratis hasta 50,000 MAU |
| Archivos (fotos) | **Cloud Storage for Firebase** | Gratis hasta 5 GB |
| IA conversacional | **Gemini API (Google AI Studio)** | Gratis dentro de límites de tasa (requests/minuto) del tier gratuito |
| WhatsApp | **Meta Cloud API (modo prueba)** | Gratis, limitado a 5 destinatarios verificados |
| Calendario | **Google Calendar API** | Gratis dentro de cuota estándar |
| Hosting/Dominio | Subdominio `*.web.app` | Gratis |

> Nota: Firebase App Hosting requiere que el proyecto esté en el plan **Blaze** (pago por uso) para poder usar Cloud Functions y App Hosting, pero el plan Blaze **incluye la misma capa gratuita** que el plan Spark — solo se cobra si se supera esa capa gratuita. Para el volumen de una demo, el costo esperado es 0 USD, pero es necesario asociar una tarjeta al proyecto de GCP/Firebase (con alertas de presupuesto en $1 configuradas como red de seguridad).

## 2.3 Seguridad mínima viable para el demo

Aunque se simplifica la infraestructura perimetral, no se elimina la seguridad de la aplicación:

- **Firestore Security Rules**: cada colección define quién puede leer/escribir (ej. solo usuarios con rol `admin`/`vendedor` pueden leer la colección `informes_venta_auto`).
- **Custom Claims de Firebase Auth**: los roles (`cliente`, `vendedor`, `admin`) se asignan como claims y se validan tanto en las Security Rules como en el frontend del CRM.
- **Cloud Functions con verificación de token**: el webhook de WhatsApp valida la firma de Meta; los endpoints del CRM verifican el ID token de Firebase Auth.
- Esto es coherente con el mensaje de "cumplimiento y seguridad" que se le quiere transmitir a la automotora, aunque falten las capas de perímetro (Cloud Armor/IAP) que sí llevaría producción.

## 2.4 Camino de migración hacia producción

1. Mover datos relacionales críticos (inventario, leads, ventas) de Firestore a Cloud SQL.
2. Agregar Cloud Load Balancer + Cloud Armor + IAP delante del CRM.
3. Cambiar Gemini API (AI Studio) por Vertex AI (mismo modelo, solo cambia el cliente/autenticación).
4. Sacar el número de WhatsApp del modo prueba y completar la verificación de negocio de Meta.
5. Activar conectores reales de MercadoLibre/Meta y definir vía de integración con chileautos.
6. Contratar y conectar Dicom/buró de crédito y agregador de datos vehiculares.

Este camino ya está detallado en [../docs/08-roadmap-fases.md](../docs/08-roadmap-fases.md).
