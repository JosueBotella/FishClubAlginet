- [ ] Inventariar campos editables y probar primero permisos propios, ajenos y administrativos.
- [x] Implementar edición y persistencia de la foto.
- [ ] Probar los casos en escritorio, Safari iOS y Chrome Android.
- [ ] Inventariar las tablas que identifican socios y probar foto, iniciales y actualización en cada vista autorizada, tanto en escritorio como en móvil.

## Comprobaciones locales de fotos

- Chromium a 390 px con ficha ficticia. Añadir desde Mi Perfil, recargar, comprobar la misma imagen desde los resultados y la edición de socios con filtro, y quitarla desde el perfil.
- API local. Una cuenta de pescador recibe 403 al intentar editar otra ficha y 400 al enviar una imagen corrupta a su perfil.
- Integración de la vista compartida en socios, cuentas, resultados, selector de participantes, clasificaciones, portada y cabecera. Quedan por probar dispositivos físicos y clasificaciones con resultados publicados.
