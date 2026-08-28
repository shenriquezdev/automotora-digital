# 6. Seguridad y Cumplimiento Legal

## 6.1 Marco legal aplicable (Chile)

### Ley 21.719 (Ley de Protección de Datos Personales)
Reemplaza gradualmente a la Ley 19.628 y crea la **Agencia de Protección de Datos Personales**. Es el marco central de este proyecto porque se tratan datos de identificación, contacto, y potencialmente **datos financieros/crediticios** (Dicom) y de **vehículos** (patente, asociada a una persona).

Obligaciones concretas que el diseño debe cumplir:

1. **Licitud y consentimiento**: todo tratamiento de datos personales requiere una base de licitud. Para datos sensibles o financieros (Dicom), se requiere **consentimiento expreso, previo, libre e informado** — de ahí la entidad `consentimiento` en el modelo de datos, con texto versionado y evidencia (IP, timestamp).
2. **Finalidad**: los datos recolectados en "Compramos tu auto" solo pueden usarse para tasar/evaluar el vehículo, no para otros fines (ej. marketing) sin un consentimiento adicional separado.
3. **Minimización de datos**: el bot de WhatsApp está diseñado para **no** recolectar ni almacenar datos sensibles (BOT-02) — se recolectan solo en el formulario web bajo HTTPS y con consentimiento explícito.
4. **Derechos ARCO+** (Acceso, Rectificación, Cancelación, Oposición, y Portabilidad/Bloqueo que agrega la nueva ley): la plataforma debe permitir que un usuario solicite ver, corregir o eliminar sus datos, y debe existir un procedimiento (aunque sea manual al inicio) para resolver estas solicitudes en el plazo legal.
5. **Registro de actividades de tratamiento**: mantener documentado qué datos se recolectan, para qué, dónde se almacenan y quién tiene acceso — este mismo documento y el modelo de datos ([04-modelo-de-datos.md](04-modelo-de-datos.md)) son la base de ese registro.
6. **Notificación de brechas de seguridad**: la ley exige notificar a la Agencia y, en ciertos casos, a los titulares afectados, ante una vulneración de seguridad de datos personales que genere riesgo. Se debe definir un procedimiento interno de respuesta a incidentes (ver 6.4).
7. **Encargado/Delegado de Protección de Datos**: recomendable designar un responsable (puede ser interno de la automotora) como punto de contacto, aunque la ley no lo exige para todas las empresas — se sugiere evaluarlo con asesoría legal según el volumen de datos tratados.
8. **Transferencias internacionales**: si se usan servicios como Vertex AI o Meta que puedan procesar datos fuera de Chile, se debe informar en la política de privacidad y evaluar cláusulas contractuales adecuadas con esos proveedores.

### Otras normas relevantes
- **Ley 19.496 (Protección de los Derechos de los Consumidores)**: información veraz sobre precios, condiciones de cotización y del proceso de "Compramos tu auto"; prohibición de publicidad engañosa en el catálogo.
- **Ley 19.983 y normativa SII**: si en el futuro se emite algún documento tributario, deberá integrarse con el sistema de facturación electrónica del SII (fuera de alcance actual).

> **Nota**: este documento entrega una guía de arquitectura orientada a cumplimiento, no constituye asesoría legal. Se recomienda validación por un abogado especializado en protección de datos antes de salir a producción, especialmente para el tratamiento de datos financieros/Dicom.

## 6.2 Controles de seguridad técnica

| Control | Implementación |
|---------|-----------------|
| Cifrado en tránsito | HTTPS obligatorio (forzado por Cloud Load Balancer), TLS 1.2+ |
| Cifrado en reposo | Cifrado nativo de Cloud SQL, Firestore y Cloud Storage (por defecto en GCP) |
| Gestión de secretos | Secret Manager para tokens de Meta, credenciales DB, API keys — nunca en código ni variables de entorno planas |
| Control de acceso al CRM | Identity-Aware Proxy (IAP) + autenticación de aplicación (Firebase Auth) + roles (RBAC) |
| Principio de mínimo privilegio | Cuentas de servicio de GCP con permisos IAM acotados por componente (el bot no tiene rol de lectura sobre tablas financieras) |
| Auditoría | Tabla `registro_auditoria` para accesos a datos sensibles + Cloud Audit Logs de GCP para accesos administrativos a la infraestructura |
| Protección perimetral | Cloud Armor (WAF) con reglas OWASP y rate limiting contra fuerza bruta / scraping del catálogo |
| Validación de entradas | Sanitización y validación de todos los formularios (web y webhook de WhatsApp) contra inyección (SQL, XSS) |
| Copias de respaldo | Backups automáticos diarios de Cloud SQL con retención de al menos 30 días |
| Monitoreo y alertas | Cloud Monitoring con alertas ante accesos anómalos (ej. exportación masiva de `informe_dicom`) |
| Retención de datos | Política de retención definida por tipo de dato (ver 6.3) con borrado automatizado al vencer el plazo |

## 6.3 Política de retención de datos (propuesta inicial)

| Tipo de dato | Retención sugerida | Justificación |
|--------------|---------------------|----------------|
| Cuenta de usuario / cliente | Mientras la cuenta esté activa + 5 años tras última interacción (plazo referencial tributario/comercial) | Trazabilidad comercial |
| Conversaciones de WhatsApp | 12-24 meses | Suficiente para soporte y calidad, evita acumulación innecesaria |
| Informes Dicom / financieros | Solo durante el proceso de evaluación de compra del vehículo; eliminar tras N días de cerrado el caso (ej. 90 días) salvo que se concrete la compra | Dato más sensible del sistema — minimizar ventana de exposición |
| Registro de auditoría | 3-5 años | Evidencia ante fiscalización o incidentes |
| Fotos de vehículos (catálogo) | Mientras el auto esté publicado + 6 meses | — |

## 6.4 Procedimiento base de respuesta a incidentes

1. Detección (alertas de Cloud Monitoring / reporte interno).
2. Contención (revocar credenciales/tokens comprometidos, aislar el servicio afectado).
3. Evaluación de impacto: ¿hay datos personales/sensibles involucrados?
4. Notificación: a la Agencia de Protección de Datos y, si corresponde, a los titulares afectados, dentro de los plazos que fije la normativa vigente al momento del incidente.
5. Remediación y análisis post-incidente documentado.

## 6.5 Roles y permisos (resumen)

| Rol | Catálogo/Web | Leads/CRM básico | Informes Dicom/multas | Configuración/Usuarios |
|-----|:---:|:---:|:---:|:---:|
| Cliente (web) | Ver | — | — | — |
| Vendedor | Ver/Editar (según sucursal) | Ver/Editar asignados | Ver (con auditoría) | — |
| Jefe de Ventas | Ver/Editar | Ver/Editar todos | Ver (con auditoría) | — |
| Administrador | Ver/Editar | Ver/Editar todos | Ver (con auditoría) | Total |
