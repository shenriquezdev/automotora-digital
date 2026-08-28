# 4. Modelo de Datos

## 4.1 Entidades principales (Cloud SQL - PostgreSQL)

### `usuario`
| Campo | Tipo | Notas |
|-------|------|-------|
| id | UUID | PK |
| firebase_uid | string | referencia a Firebase Auth |
| nombre, email, telefono | string | |
| rol | enum | `cliente`, `vendedor`, `jefe_ventas`, `admin` |
| sucursal_id | UUID (nullable) | null si es `cliente` |
| creado_en | timestamp | |

### `sucursal`
| Campo | Tipo | Notas |
|-------|------|-------|
| id | UUID | PK |
| nombre, direccion, comuna | string | |
| google_calendar_id | string | calendario asociado |

### `auto`
| Campo | Tipo | Notas |
|-------|------|-------|
| id | UUID | PK |
| sucursal_id | UUID | FK |
| marca, modelo, version, anio | string/int | |
| precio | numeric | |
| kilometraje | int | |
| estado | enum | `disponible`, `reservado`, `vendido` |
| descripcion | text | |
| fotos | string[] | rutas en Cloud Storage |
| creado_en / actualizado_en | timestamp | |

### `publicacion_portal`
| Campo | Tipo | Notas |
|-------|------|-------|
| id | UUID | PK |
| auto_id | UUID | FK a `auto` |
| portal | enum | `mercadolibre`, `meta`, `chileautos` |
| estado_sincronizacion | enum | `pendiente`, `publicado`, `error`, `manual` |
| id_externo | string | ID de la publicación en el portal |
| ultima_sincronizacion | timestamp | |

### `lead`
| Campo | Tipo | Notas |
|-------|------|-------|
| id | UUID | PK |
| tipo | enum | `cotizacion`, `venta_auto`, `soporte` |
| origen | enum | `web`, `whatsapp`, `portal` |
| auto_id | UUID (nullable) | si aplica a un auto del catálogo |
| usuario_id | UUID (nullable) | si el cliente está autenticado |
| nombre_contacto, telefono, email | string | para leads sin cuenta |
| estado | enum | `nuevo`, `contactado`, `cotizado`, `cerrado`, `perdido` |
| vendedor_asignado_id | UUID (nullable) | FK a `usuario` |
| creado_en | timestamp | |

### `solicitud_venta_auto` (Compramos tu auto)
| Campo | Tipo | Notas |
|-------|------|-------|
| id | UUID | PK |
| lead_id | UUID | FK |
| patente, marca, modelo, anio, kilometraje | string/int | |
| estado_general | text | |
| fotos | string[] | |
| informe_multas (JSON) | jsonb | **mock** en esta fase |
| informe_valor_fiscal (JSON) | jsonb | **mock** |
| informe_permiso_circulacion (JSON) | jsonb | **mock** |
| informe_dicom (JSON) | jsonb | **mock**, requiere `consentimiento_id` válido |
| consentimiento_id | UUID | FK a `consentimiento` (obligatorio antes de generar informes) |

### `consentimiento`
| Campo | Tipo | Notas |
|-------|------|-------|
| id | UUID | PK |
| usuario_id / lead_id | UUID | a quién pertenece |
| tipo | enum | `tratamiento_datos_generales`, `consulta_dicom`, `consulta_financiera` |
| texto_version | string | versión del texto legal aceptado |
| aceptado_en | timestamp | |
| ip_origen | string | evidencia de aceptación |

### `cita`
| Campo | Tipo | Notas |
|-------|------|-------|
| id | UUID | PK |
| lead_id (nullable) / usuario_id | UUID | |
| auto_id (nullable) | UUID | |
| sucursal_id | UUID | |
| vendedor_id | UUID | |
| fecha_hora | timestamp | |
| tipo | enum | `visita`, `test_drive`, `entrega_documentos` |
| estado | enum | `agendada`, `confirmada`, `cancelada`, `realizada` |
| google_event_id | string | referencia al evento sincronizado |

### `venta`
| Campo | Tipo | Notas |
|-------|------|-------|
| id | UUID | PK |
| auto_id | UUID | FK |
| lead_id | UUID | FK |
| vendedor_id | UUID | FK |
| monto | numeric | |
| fecha | timestamp | |

### `registro_auditoria`
| Campo | Tipo | Notas |
|-------|------|-------|
| id | UUID | PK |
| usuario_id | UUID | quién accedió |
| recurso | string | ej. `solicitud_venta_auto.informe_dicom` |
| recurso_id | UUID | |
| accion | enum | `lectura`, `creacion`, `modificacion`, `exportacion` |
| timestamp | timestamp | |
| ip_origen | string | |

## 4.2 Entidades en Firestore (tiempo real)

### `conversaciones/{conversacion_id}`
```
{
  telefono_cliente: string,
  lead_id: string | null,
  estado: "bot" | "esperando_humano" | "atendido_por_humano",
  vendedor_asignado_id: string | null,
  intencion: "cotizacion" | "venta_auto" | "soporte" | "reclamo",
  ultima_actividad: timestamp,
  mensajes: subcolección
}
```

### `conversaciones/{id}/mensajes/{mensaje_id}`
```
{
  autor: "cliente" | "bot" | "vendedor:{usuario_id}",
  texto: string,
  timestamp: timestamp,
  metadata: { auto_id?: string, accion_bot?: string }
}
```

## 4.3 Relaciones clave

- Un `auto` puede tener múltiples `publicacion_portal` (uno por portal externo).
- Un `lead` puede originar una `cita` y eventualmente una `venta`.
- Una `solicitud_venta_auto` **requiere** un `consentimiento` vigente antes de poder generar cualquier informe (Dicom, multas, etc.) — regla de negocio y legal.
- Todo acceso a `informe_dicom` o `informe_multas` desde el CRM genera una fila en `registro_auditoria`.
