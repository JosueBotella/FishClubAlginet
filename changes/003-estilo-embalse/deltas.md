# Cambio 003 · Estilo Embalse

Base de implementación `c6bf688`. Dirección visual aceptada por Josué. Los criterios detallados y la implementación quedan pendientes de revisión. Complementa la propuesta de usabilidad móvil NFR-007.

## Añadidos

### NFR-008 — Identidad visual y legibilidad

Cuando una persona navegue por la web, la interfaz DEBERÁ mantener la misma jerarquía, tipografía, colores y controles desde el acceso hasta la administración.

| Elemento | Referencia de la maqueta |
|---|---|
| Cabecera y texto principal | Verde profundo `#082F32` y `#0C3636` |
| Fondo y superficies de lectura | Arena `#F2F3E9` y marfil `#FFFEFA` |
| Acción principal | Ámbar `#FFBF62` sobre el que se lee texto oscuro `#152F2D` |
| Selección y estado abierto | Verde `#126054` con blanco y menta `#B4EDC9` con verde oscuro |
| Imagen de portada | Paisaje vectorial del embalse incluido en la maqueta, decorativo, con degradado bajo el texto |
| Controles | Tipografía del sistema o Inter, cuerpo de 17 px, objetivos táctiles de al menos 48 px de alto y foco visible |

**DADO** un usuario que entra desde el móvil, **CUANDO** abre un formulario y comete un error, **ENTONCES** identifica el campo y el mensaje por texto, puede corregirlo con el teclado abierto y alcanza la acción principal sin ampliar la página.

**DADA** una pantalla estrecha, **CUANDO** se apilan la ilustración, el título y las tarjetas, **ENTONCES** ningún texto se superpone a la zona clara de la imagen ni se corta. Las tablas anchas admiten desplazamiento interno sin desplazar toda la página.

### FR-PORT-007 — Portada adaptada al rol

Cuando haya una próxima jornada visible, la portada DEBERÁ destacar su nombre, fecha, hora, estado y una acción permitida para la cuenta actual. Si faltan datos, la interfaz omitirá los campos ausentes sin inventarlos.

- **DADO** un socio, **CUANDO** abre la portada, **ENTONCES** puede consultar su inscripción o acceder al flujo de inscripción disponible. Si está cerrada o completa, ve el motivo y no se le ofrece inscribirse.
- **DADO** un administrador, **CUANDO** consulta la jornada, **ENTONCES** ve plazas ocupadas y capacidad y puede abrir la gestión existente del concurso.
- **DADA** una liga sin próximas jornadas, **CUANDO** se abre la portada, **ENTONCES** se muestra un mensaje explícito y sigue disponible la clasificación existente. La carga, la ausencia de liga y el error de consulta tienen mensajes distintos.
- **DADA** una clasificación con resultados, **CUANDO** se cambia entre puntos y peso, **ENTONCES** se conservan las cifras y el orden oficiales de cada modalidad y se muestra la unidad. La pieza mayor continúa accesible.
