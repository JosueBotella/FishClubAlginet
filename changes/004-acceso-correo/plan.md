# Plan técnico propuesto

1. Integrar la revocación de sesiones del cambio 002. Conservar el acceso administrativo actual. Revisar la creación y vinculación de fichas antes de cerrar el registro público.
2. Separar solicitud y confirmación. Generar un secreto aleatorio, conservar solo su resumen y vincularlo a la cuenta y a su versión de seguridad. Consumirlo atómicamente tras comprobar vigencia, ficha, roles y bloqueo. Emitir la sesión por el mismo mecanismo que el acceso actual.
3. Limitar solicitudes por dirección y origen. Invalidar enlaces previos al reenviar. Usar un origen HTTPS configurado, evitar secretos en registros y no incluir sesiones en URL. Una lectura automática del correo no inicia sesión.
4. Probar con un buzón local de desarrollo sin enviar correos reales. Configurar el remitente y el proveedor por entorno cuando estén decididos. Cualquier dependencia nueva requiere evaluación previa.
5. Adaptar la pantalla móvil con instrucciones breves, confirmación y reenvío. Conservar una vía diferenciada para administradores.
