# Aceptación de la [ficha del socio](../changes/005-ficha-socio/propuesta.md)

- Dado un administrador, cuando edita una ficha y la abre de nuevo, verá los cambios guardados, incluida la foto.
- Dado un usuario sin foto, cuando abre Mi Perfil, verá su inicial y podrá elegir una imagen desde el móvil.
- Dada una cuenta vinculada, cuando el usuario o el administrador sustituye la foto, ambas vistas mostrarán la nueva imagen. Al quitarla volverá la inicial.
- Dada una imagen inválida, cuando se intenta subir, se informará del error y se conservará la anterior.
- Dado un socio sin permisos administrativos, cuando intente modificar otra ficha o foto directamente mediante la API, se denegará la operación.
