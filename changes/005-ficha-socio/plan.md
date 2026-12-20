Revisar el vínculo entre cuenta y pescador para mantener una sola foto. Definir almacenamiento privado, formatos, tamaño máximo y validación del contenido antes de implementar. Comprobar permisos en el servidor en cada operación. Mantener la foto anterior si falla la sustitución.

Reutilizar un componente de foto y nombre con dimensiones reservadas y foto decorativa para lectores de pantalla. Resolver la identidad por el vínculo con la ficha, incluso con nombres repetidos. Verificar que la columna fija no tape las acciones al desplazar la tabla.

## Decisiones para la primera versión

El navegador acepta JPEG, PNG y WebP hasta 10 MiB y prepara un recorte cuadrado centrado de 256 px. La API solo acepta JPEG de 256 × 256 hasta 256 KiB. SkiaSharp y su paquete nativo Linux permiten verificar la decodificación y volver a codificar sin metadatos en el contenedor. Se conserva solo la miniatura en un volumen privado de la API. Incluir el volumen en copias de seguridad. Las cuentas sin ficha pueden gestionar su propia foto. Al vincular ficha prevalece la foto de la ficha. Las modificaciones de foto son inmediatas e independientes del resto del formulario.
