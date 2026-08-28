# 3. Datos y Mocks

## 3.1 Colecciones de Firestore

```
usuarios/{uid}
  - nombre, email, telefono
  - rol: "cliente" | "vendedor" | "admin"
  - creadoEn

autos/{autoId}
  - marca, modelo, version, anio
  - precio, kilometraje, estado: "disponible" | "reservado" | "vendido"
  - descripcion, fotos: string[]
  - publicaciones: { mercadolibre: "publicado"|"pendiente", meta: ..., chileautos: ... }  // simulado
  - creadoEn, actualizadoEn

leads/{leadId}
  - tipo: "cotizacion" | "venta_auto" | "soporte"
  - origen: "web" | "whatsapp"
  - autoId (opcional), nombreContacto, telefono, email
  - estado: "nuevo" | "contactado" | "cotizado" | "cerrado" | "perdido"
  - vendedorAsignadoId (opcional)
  - creadoEn

solicitudesVentaAuto/{solicitudId}
  - leadId, patente, marca, modelo, anio, kilometraje, estadoGeneral, fotos: string[]
  - consentimientoId
  - informe: { multas: {...}, valorFiscal: {...}, permisoCirculacion: {...}, dicom: {...} }  // generado mock

consentimientos/{consentimientoId}
  - leadId, tipo, textoVersion, aceptadoEn, ipOrigen

citas/{citaId}
  - leadId (opcional), autoId (opcional), vendedorId
  - fechaHora, tipo: "visita" | "test_drive"
  - estado: "agendada" | "confirmada" | "cancelada" | "realizada"
  - googleEventId

conversaciones/{conversacionId}
  - telefonoCliente, leadId (opcional)
  - estado: "bot" | "esperando_humano" | "atendido_por_humano"
  - intencion, ultimaActividad
  - mensajes/{mensajeId}: { autor, texto, timestamp }

registroAuditoria/{registroId}
  - usuarioId, recurso, recursoId, accion, timestamp
```

Esta estructura es una traducción directa a NoSQL del modelo relacional definido en [../docs/04-modelo-de-datos.md](../docs/04-modelo-de-datos.md), manteniendo los mismos nombres de campo en la medida de lo posible para facilitar la futura migración a Cloud SQL.

## 3.2 Datos semilla (seed) sugeridos

- **15-20 autos** de ejemplo, variados en marca/precio/año, con fotos de stock (libres de derechos) o genéricas.
- **1 sucursal** de ejemplo con dirección ficticia y un Google Calendar de prueba conectado.
- **3-5 leads** de ejemplo en distintos estados, para que el Kanban/dashboard no se vea vacío.
- **2-3 conversaciones de WhatsApp** de ejemplo pre-cargadas (además de la conversación real que se genere en vivo durante la demo).
- **1-2 solicitudes de "Compramos tu auto"** ya resueltas, para mostrar el informe mock completo sin depender de generarlo en vivo.

## 3.3 Lógica de generación de informes mock

Para que la demo se sienta consistente (no aleatoria en cada clic), el generador de mock debe ser **determinístico por patente**:

- Usar la patente como semilla (hash simple) para generar siempre el mismo resultado para la misma patente durante toda la demo.
- Ejemplo de salida:
  - `multas`: 0-2 multas de ejemplo con fecha y monto.
  - `valorFiscal`: monto calculado con una tabla simplificada por año/marca (aprovechando que el valor fiscal real del SII sí es un dato público tabulable).
  - `permisoCirculacion`: estado "al día" o "pendiente" con fecha de vencimiento de ejemplo.
  - `dicom`: nivel de riesgo de ejemplo ("sin observaciones", "observaciones menores") — **nunca mostrar esto sin que exista antes un registro en `consentimientos`**, incluso en la demo, para poder explicar el flujo de cumplimiento a la automotora.

## 3.4 Simulación de portales

El botón "Publicar en [portal]" en el CRM simplemente escribe `publicaciones.<portal> = "publicado"` en el documento del auto en Firestore, sin llamar a ninguna API externa. Se etiqueta visualmente como *"Integración simulada — en producción esto publica automáticamente en MercadoLibre/Meta"* para que quede claro en la presentación que es un placeholder intencional, no una funcionalidad rota.
