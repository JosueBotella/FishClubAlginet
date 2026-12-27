- [x] Reproducir la discrepancia con pruebas antes de modificar la aplicación.
- [x] Reutilizar el cálculo al editar y respetar las posiciones guardadas al consultar.
- [x] Comprobar orden, asistencia, empates, aislamiento, guardado y suites de regresión.

Las tres pruebas de DraftRecalculationTests fallaron antes de la corrección y pasaron después. Resultado completo de la rama con pesaje y fotos incluido, 278 pruebas del servidor y 122 de interfaz superadas. Compilación web y Docker correcta.

Comprobación adicional en SQL Server local dentro de una transacción temporal. Tras corregir 1000 g a 4000 g se consultó de nuevo el concurso sin entidades en caché. Se verificaron los tres identificadores en orden, sus posiciones y los puntos con el mínimo de la liga. Se revirtió la transacción y se confirmó que el concurso temporal ya no existía.
