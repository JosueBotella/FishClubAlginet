# Plan técnico propuesto

1. Integrar la revocación de sesiones del cambio 002. Conservar el acceso administrativo actual. Revisar la creación y vinculación de fichas antes de cerrar el registro público.
2. Separar solicitud y confirmación. Generar un secreto aleatorio, conservar solo su resumen y vincularlo a la cuenta y a su versión de seguridad. Consumirlo atómicamente tras comprobar vigencia, ficha, roles y bloqueo. Emitir la sesión por el mismo mecanismo que el acceso actual.
3. Limitar solicitudes por dirección y origen. Invalidar enlaces previos al reenviar. Usar un origen HTTPS configurado, evitar secretos en registros y no incluir sesiones en URL. Una lectura automática del correo no inicia sesión.
4. Probar con un buzón local de desarrollo sin enviar correos reales. Usar el [adaptador intercambiable](correo.md) por entorno. Cualquier dependencia nueva requiere evaluación previa.
5. Adaptar la pantalla móvil con instrucciones breves, confirmación y reenvío. Conservar una vía diferenciada para administradores.
Usar Email:PublicOrigin (HTTPS), confirmación explícita desde fragmento, un envío por minuto por socio y diez minutos de vigencia. Mantener contraseña. Desactivar la opción si falta proveedor. Probar confirmación concurrente y revocación.
Por origen de red, aceptar como máximo 30 solicitudes de envío por minuto por instancia (configurable mediante Email:RequestsPerMinute). La siguiente devuelve 429 para cualquier dirección. Tras un proxy se comparte su límite hasta configurar proxies de confianza.
