# Aceptación de la [ficha del socio](../changes/005-ficha-socio/propuesta.md)

- Dado un administrador, cuando edita una ficha y la abre de nuevo, verá los cambios guardados, incluida la foto.
- Dado un usuario sin foto, cuando abre Mi Perfil, verá su inicial y podrá elegir una imagen desde el móvil.
- Dada una cuenta vinculada, cuando el usuario o el administrador sustituye la foto, ambas vistas mostrarán la nueva imagen. Al quitarla volverá la inicial.
- Dada una imagen inválida, cuando se intenta subir, se informará del error y se conservará la anterior.
- Dado un socio sin permisos administrativos, cuando intente modificar otra ficha o foto directamente mediante la API, se denegará la operación.
- Dado un socio con foto, cuando se muestra en cualquier tabla o tarjeta equivalente, aparece su foto junto al nombre. Dos socios con el mismo nombre conservan sus propias fotos al ordenar y filtrar.
- Dada una foto ausente, eliminada o inaccesible, cuando se carga la tabla se muestran las iniciales sin desplazar el nombre. Tras sustituirla y recargar, todas las vistas muestran la nueva foto.
- Dado un móvil de 320 píxeles de ancho y un nombre largo, cuando se desplaza la clasificación o la tabla de resultados, la foto y el nombre permanecen juntos y permiten acceder a las acciones.
