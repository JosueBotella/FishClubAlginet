# Casos de presentación para [NFR-008 y FR-PORT-007](../changes/003-estilo-embalse/deltas.md)

La referencia visual es la maqueta de la revisión `f0997cb`. Josué autorizó implementar el estilo el 12 de diciembre de 2026. La aceptación del resultado permanece abierta. Los anchos se miden en píxeles CSS.

| Caso | Situación | Resultado esperado |
|---|---|---|
| V01 | Acceso a 320, 360, 390 y 412 px | Se distinguen ambos campos, el botón de acceso y el foco de teclado. No hay desplazamiento horizontal de la página. |
| V02 | Socio en portada a 320 y 360 px | El nombre de la liga y la cuenta no ensanchan la cabecera. La acción principal corresponde al socio. |
| V03 | Administrador en portada a 320 y 360 px | Los controles de gestión y el aforo se leen sin desplazar la página lateralmente. |
| V04 | Pantalla apaisada de 844 × 390 y escritorio de 1366 × 850 | La navegación y la clasificación siguen accesibles. El paisaje no tapa el texto. |
| V05 | Competición abierta con y sin inscripción propia, cerrada o completa | El texto y la acción distinguen cada estado. No se ofrece una segunda inscripción. |
| V06 | Clasificación por puntos y por peso | Se preservan el orden del servidor y las unidades. La pieza mayor continúa accesible. |
| V07 | Sin liga, sin próxima jornada o fallo de carga | La pantalla explica el estado. No muestra datos de la maqueta. |
| V08 | Perfil del socio y Clasificación Detallada a 320–430 px y texto al 200 % | Las pestañas, la ficha federativa, el cambio de contraseña, la matriz con desplazamiento interno y la tarjeta de Pieza Mayor mantienen la identidad Embalse sin desbordar la página. |
| V09 | Tablas y filtros de administración (usuarios, pescadores, ligas, concursos y resultados) a 320–430 px, apaisado 844 × 390 y texto al 200 % | Cada tabla se desplaza internamente sin desplazar la página completa; los encabezados, filtros y etiquetas no se recortan ni se solapan. |
| V10 | Objetivos táctiles, nombres accesibles y modales en móvil | Todos los botones, iconos de acción (`ActionIcon`), entradas y enlaces independientes miden >= 48 px de alto, tienen nombre accesible (`aria-label` o texto) y los formularios modales se apilan a una columna en pantallas estrechas. |

Medición inicial en Chromium con respuestas simuladas, sobre la versión anterior al cambio. Con una liga activa y una dirección de correo de ejemplo, el ancho de la página excedía el visible en 66 px para el administrador y 57 px para el socio a 320 px. A 360 px ambas portadas excedían el ancho en 7 px.

Auditoría independiente sobre el commit `6903f77` en Chromium headless (API simulada, 99 comprobaciones en 11 rutas × 9 viewports exactos 320/360/375/390/412/430 px, 844 × 390 apaisado, 1366 × 850 y 390 px al 200 %):
- **Antes (sobre `6903f77`)**: `45` desbordamientos horizontales en vistas interiores, `ActionIcon` en `44 × 44 px`, `PasswordInput` `innerInput` en `46 px`, enlace de clasificación en `26 px` y `29` botones de icono sin `aria-label`.
- **Después (tras pantallas interiores de Codex + ajustes táctiles/contraste)**: `99 / 99` comprobaciones con `0` desbordamientos horizontales, `0` controles interactivos `< 48 px` y `0` botones sin nombre accesible, además de contraste corregido en subtítulos e insignias sobre cabeceras oscuras (`.club-heading`).

La comprobación en Chromium no sustituye la verificación en dispositivos Android e iOS ni la prueba de uso con un socio.
