# Privacidad y RGPD — requisitos iniciales

Documento de requisitos, no asesoramiento jurídico ni política publicada.

## Principios

- Colecciones privadas por defecto y aislamiento entre usuarios.
- Recoger solo datos necesarios para cuenta, colección y sincronización.
- Permitir exportar la colección y eliminar cuenta/datos.
- Documentar finalidad, base jurídica, conservación y proveedores externos.
- No enviar fotografías a servicios de IA sin información y consentimiento adecuados.
- El consentimiento para usar fotos para mejorar el sistema debe ser separado y opcional.
- Eliminar EXIF/GPS y otros metadatos innecesarios de las fotos subidas.
- Fotos propias (D-052): bucket privado por usuario, enlaces firmados temporales y recodificación sin EXIF/GPS antes de subir.
- No almacenar credenciales ni secretos en el cliente.
- Aplicar controles de acceso por usuario en backend y probarlos.

## Pendiente

Determinar proveedor, región de alojamiento, encargados de tratamiento, transferencias internacionales, plazos de retención, textos legales y mecanismo de consentimiento. Verificar condiciones de los planes gratuitos y de cualquier servicio de IA.


## Requisitos concretos previos a producción — F0-08 (D-034)

La lista siguiente convierte los principios de D-029 en verificaciones pendientes. Su inclusión no acredita implementación ni cumplimiento.

### Gobernanza y transparencia
- Identificar quién determina fines/medios y, si corresponde, responsables conjuntos; documentar encargados y subencargados de cada proveedor.
- Confirmar región real de alojamiento, transferencias internacionales y garantías aplicables; revisar DPA, términos, subencargados y cambios de plan.
- Determinar finalidades, base jurídica, categorías de datos, destinatarios, conservación, ejercicio de derechos y procedimiento de incidentes.
- Preparar información de privacidad y textos legales adecuados antes de recoger datos reales. No asumir que la excepción doméstica resulta automáticamente aplicable por tratarse de pocos usuarios.
- Documentar el procedimiento de acceso administrativo y limitarlo a personas autorizadas.

### Seguridad técnica y pruebas
- Probar RLS en todas las tablas privadas con identidades distintas, incluyendo intentos de lectura, escritura, modificación y borrado cruzados.
- Probar aislamiento de Storage, rutas/objetos, permisos de descarga y ausencia de acceso público no intencionado.
- Mantener claves privilegiadas fuera del cliente, CI público, logs y repositorio; revisar secretos y permisos de despliegue.
- Probar autenticación, recuperación, revocación de sesiones y altas restringidas.
- Eliminar EXIF/GPS y metadatos innecesarios de imágenes si se habilitan fotografías en una fase futura.
- Implementar y probar exportación y eliminación de cuenta/datos, incluida la propagación a copias conforme al plazo de retención documentado.

### Continuidad y operación
- Generar backups cifrados independientes de base de datos y archivos en dos ubicaciones separadas y con control de acceso.
- Ejecutar una restauración real en un entorno aislado y comprobar integridad, permisos, consistencia y respeto de eliminaciones.
- No guardar backups ni exportaciones privadas en GitHub, repositorios públicos o artefactos accesibles públicamente.
- Documentar periodicidad, retención, responsables, recuperación, incidentes y revisión de proveedores/cuotas.
- Tratar el keep-alive de Supabase como mitigación opcional y no garantizada; nunca relajar RLS ni utilizar service_role para generar actividad.

La revisión jurídica debe preceder a producción y no puede sustituirse por esta lista técnica. La verificación de seguridad debe realizarse sobre la implementación real.
