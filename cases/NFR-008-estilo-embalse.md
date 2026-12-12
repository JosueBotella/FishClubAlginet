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

Medición inicial en Chromium con respuestas simuladas, sobre la versión anterior al cambio. Con una liga activa y una dirección de correo de ejemplo, el ancho de la página excedía el visible en 66 px para el administrador y 57 px para el socio a 320 px. A 360 px ambas portadas excedían el ancho en 7 px.

La comprobación en Chromium no sustituye la verificación en dispositivos Android e iOS ni la prueba de uso con un socio.
