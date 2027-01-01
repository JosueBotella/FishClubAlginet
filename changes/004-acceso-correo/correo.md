# FR-AUTH-008 · Transporte del correo

Al solicitar un envío, la aplicación entrega destinatario y enlace HTTPS a IAccessEmailSender. Para añadir otro proveedor se implementa este contrato y se registra su selección en la API. Cambiar entre adaptadores instalados requiere configurar el entorno y reiniciar la API. El acceso y los permisos permanecen independientes.

- Sin proveedor, ningún envío debe salir. Una selección desconocida o incompleta debe impedir el arranque.
- Con Brevo, cada llamada realiza una petición sin redirecciones. Si falla, el servicio comunica el error sin registrar el enlace ni el cuerpo de respuesta.
- Verificar con transporte simulado. No activar el inicio de sesión hasta implementar el resto del plan.

## Configuración por entorno

| Docker Compose | API directa | Valor |
|---|---|---|
| EMAIL_PROVIDER | Email__Provider | Disabled por defecto o Brevo |
| EMAIL_PUBLIC_ORIGIN | Email__PublicOrigin | Origen HTTPS de la web sin ruta, obligatorio con Brevo |
| EMAIL_REQUESTS_PER_MINUTE | Email__RequestsPerMinute | Solicitudes por minuto y origen, 30 por defecto |
| BREVO_ENDPOINT | Email__Brevo__Endpoint | https://api.brevo.com/v3/smtp/email (predeterminado en Compose) |
| BREVO_API_KEY | Email__Brevo__ApiKey | Inyectar desde el almacén de secretos del entorno |
| BREVO_SENDER | Email__Brevo__Sender | Dirección verificada |
| BREVO_TEMPLATE_ID | Email__Brevo__TemplateId | Identificador numérico de plantilla transaccional activa |

En la plantilla, usar el botón «Entrar al club» con destino `{{ params.ACCESS_URL }}`. Desactivar el seguimiento de clics para evitar reescrituras del enlace. Verificar el destino HTTPS del proveedor antes de inyectar la clave. Mantener la clave fuera del repositorio y del frontend. Recrear el contenedor de la API tras cambiar variables. Para suspender el envío, volver a Disabled y retirar la clave.

[Contrato de la API de Brevo](https://developers.brevo.com/reference/send-transac-email)
