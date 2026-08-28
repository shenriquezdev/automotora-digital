# 7. Costos Estimados de Producción

> Estimación referencial en USD, para una automotora pequeña-mediana (1-3 sucursales, ~100-300 autos publicados, ~1,000-3,000 leads/conversaciones al mes). Los precios de GCP y de terceros cambian con frecuencia — antes de contratar, validar con la [Calculadora de Precios de GCP](https://cloud.google.com/products/calculator) y las tarifas vigentes de Meta. Esto NO es una cotización formal.

## 7.1 Google Cloud Platform (mensual)

| Servicio | Uso estimado | Costo aproximado (USD/mes) |
|----------|--------------|------------------------------|
| Cloud Run (Web + API + CRM + Webhook) | Tráfico bajo-medio, scale-to-zero fuera de horario | 15 – 40 |
| Cloud SQL (PostgreSQL, instancia pequeña `db-custom-1-3840` o similar) | Base transaccional CRM | 30 – 60 |
| Firestore | Conversaciones y chat en tiempo real, volumen medio | 5 – 15 |
| Cloud Storage | Fotos de autos y formularios (decenas de GB) | 1 – 5 |
| Cloud Load Balancer + Cloud Armor | 1 balanceador + reglas WAF básicas | 20 – 30 |
| Identity-Aware Proxy (IAP) | Incluido sin costo adicional (solo se paga el Load Balancer) | 0 |
| Secret Manager | Bajo volumen de secretos | 1 – 3 |
| Vertex AI (Gemini) | Uso moderado del bot (miles de mensajes/mes) | 10 – 40 |
| Pub/Sub | Volumen bajo de eventos internos | 0 – 2 |
| Cloud Build + Artifact Registry | CI/CD, builds moderados | 0 – 5 (capa gratuita suele cubrir uso bajo) |
| Cloud Logging / Monitoring | Retención estándar | 0 – 10 |
| **Subtotal GCP** | | **≈ 82 – 210 USD/mes** |

## 7.2 Servicios de terceros (mensual)

| Servicio | Costo aproximado |
|----------|--------------------|
| Meta Cloud API (WhatsApp) | Gratis hasta ~1,000 conversaciones/mes; sobre ese umbral, cobro variable por conversación (a confirmar tarifa vigente por país al momento de implementar) |
| Google Workspace (cuentas del personal para Calendar) | 6 – 14 USD/usuario/mes (si no lo tienen ya) |
| Dominio (.cl) | ~15-20 USD/año |
| Certificado SSL | Gratis (gestionado por GCP) |
| Firebase Authentication | Gratis hasta 50,000 MAU |
| MercadoLibre / Meta Catalog API | Gratis (comisiones de venta de MercadoLibre son aparte, no relacionadas a la API) |
| **Dicom/Equifax u otro buró de crédito** (cuando se active en Fase 2) | Variable, típicamente cobro por consulta — a negociar directamente por la automotora, fuera del presupuesto de infraestructura |

## 7.3 Estimación total de referencia

| Escenario | Rango mensual aproximado |
|-----------|-----------------------------|
| Piso (bajo uso, dentro de capas gratuitas donde aplique) | ~90 – 120 USD/mes |
| Techo (uso medio, con Workspace y algo de volumen de WhatsApp pagado) | ~200 – 280 USD/mes |

Esto **no incluye** desarrollo (horas de ingeniería) ni eventuales contratos comerciales con burós de crédito o agregadores de datos vehiculares, que se gestionan aparte y dependen de la automotora.

## 7.4 Palancas para bajar el costo si es necesario

- Usar Cloud SQL en modo `db-f1-micro` mientras el volumen sea bajo (ahorra ~15-20 USD/mes) — implica menos rendimiento, aceptable en etapas iniciales.
- Diferir Cloud Armor/WAF avanzado hasta tener tráfico real que lo justifique (mantener igual el Load Balancer con reglas básicas).
- Empezar sin Google Workspace pagado si el personal ya tiene cuentas Gmail personales para Calendar (limitación: menos control administrativo).
- Negociar con Meta el uso de plantillas de "utility" (más económicas) en vez de "marketing" para notificaciones transaccionales (confirmación de cita, etc.).
