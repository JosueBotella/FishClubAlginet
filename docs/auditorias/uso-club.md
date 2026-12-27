# Auditoría funcional del club

**Prioridad inmediata** · Evitar cambios silenciosos de gramos y pérdida de puntos al corregir un acta. Después, comprobar bajas y reinscripciones antes del próximo sorteo.

Antigravity revisó estáticamente la versión 5ec45b5. Este informe reconstruye sus conclusiones a partir del historial recuperado y las contrasta con pruebas propias. Se perdieron los documentos temporales originales. La revisión de fotos se hizo después, en la rama 434c846. Ninguna corrección de las reglas deportivas se incluye en este informe.

## Evidencia reproducida en Chromium

Con una ventana de 390 píxeles y datos ficticios, entrar como administrador en Resultados, vaciar Mínimo pieza mayor, teclear la entrada y guardar. Para puntos, abrir Crear liga y completar el nombre. Las solicitudes se interceptaron antes de llegar al servidor.

| Entrada | Solicitud observada | Criterio de aceptación propuesto |
|---|---|---|
| 2.000 en gramos | 2 | Exigir aclaración o confirmación antes de enviar una cantidad ambigua. |
| 2,5 en gramos | 25 | Nunca concatenar las cifras eliminando la coma. |
| 2500 en gramos | 2500 | Mantener el entero exacto. |
| 1.5 puntos mínimos | 1.5 | Avisar junto al campo. La liga espera un entero. |
| 2 puntos mínimos | 2 | Aceptar el entero. |
| Puntos mínimos vacío | Sin envío | Conservar esta validación. |

Referencias en CompetitionResultsPage.tsx, líneas 162 y 359–365, CreateEditLeagueModal.tsx, líneas 35–40 y 115–129, y LeagueRequests.cs. Repetir con pegado, espacios, negativos, cero y valores fuera de rango. Comprobar también peso total y pieza mayor. Acordar con el club si admite separadores locales.

## Tres errores reproducidos en el gestor de pesaje

Se ejecutaron tres casos en una copia de la rama principal 1992590 con repositorios simulados. **Los tres fallaron en la aserción de rechazo**. El gestor aceptó editar un resultado validado, una pieza de 1500 g con un total de 1200 g y un total de −1 g. Estas pruebas invocan el gestor directamente. No demuestran que la interfaz permita todas las entradas ni escriben en SQL Server.

[FunctionalAuditTests.cs](FunctionalAuditTests.cs) conserva el ensayo fuera de la batería ordinaria. Para repetirlo en una rama de corrección, copiarlo a FishClubAlginet.Tests y ejecutar `dotnet test FishClubAlginet.Tests --filter FunctionalAuditTests`. Los tres casos deben rechazar el cambio, conservar puntos y posición y evitar la escritura. Añadir un control válido y pruebas del recorrido completo a través de la API.

## Riesgos y pruebas pendientes por recorrido

Cada fila propone una prueba independiente. Las observaciones de código requieren una comprobación completa antes de cerrar el fallo. Las decisiones deportivas aún abiertas necesitan ratificación del club.

| Prioridad y recorrido | Pasos y evidencia | Resultado que se debe comprobar |
|---|---|---|
| Alta · Corregir el pesaje | En borrador, cambiar el peso del segundo hasta superar al primero. UpdateCompetitionResultCommandHandler.cs, líneas 30–42, llama a CompetitionResult.RecordResult, líneas 49–56, que pone a cero puntos y posición. | Recalcular todas las posiciones afectadas antes de publicar o exigir un nuevo cálculo explícito. Tras validar, ninguna edición o baja ordinaria debe cambiar el acta. |
| Alta · Reinscripción | Inscribir, retirar desde administración y volver a inscribir. RegisterFishermanCommandHandler.cs, líneas 54–61, busca duplicados sin excluir bajas. CompetitionResultConfiguration.cs, líneas 53–61, impone índices únicos. | Probar en SQL Server. Debe quedar una plaza activa si el club permite volver. Sortear después y comprobar que las bajas no reservan puestos. Si se prohíbe volver, avisar antes de retirar. |
| Alta · Cancelación | Mi Perfil ofrece cancelar con plazo abierto en ProfilePage.tsx, líneas 206–214 y 567–574. CompetitionsController.cs, líneas 170–174, exige administrador. | Decidir si el socio puede cancelar su inscripción. Si se reserva a administración, retirar la acción del perfil. Comprobar el cierre del plazo. |
| Alta · Documentos | Alta con documento de nueve caracteres, dos altas sin licencia y edición vaciando la licencia. Fisherman.cs, línea 100, fija mínimo diez. FishermanConfiguration.cs, líneas 19–24, exige licencia única. | Acordar reglas por documento y obligatoriedad de la licencia. Verificar mensajes junto al campo, duplicados, espacios y conservación de la ficha. |
| Alta · Clasificación | Preparar dos empatados, un ausente, un asistente sin capturas y dos jornadas con un descarte. Comparar listado, matriz, portada y archivo. | Ratificar desempate, descarte y tratamiento de ausencias antes de fijar puntos esperados. Diferenciar resultado provisional y ganador. |
| Media · Fechas | Crear concurso sin cambiar el día, probar inicio 14 h y fin 9 h, borrar la hora y repetir cerca de medianoche. CreateCompetitionModal.tsx usa hoy y CreateCompetitionCommandHandler.cs, línea 130, exige una fecha futura en UTC. | Alinear día admitido y zona horaria. Decidir si hay jornadas nocturnas. Probar ayer, hoy, mañana y fin de año. |
| Media · Archivo | Archivar, recuperar y archivar de nuevo una liga. ArchiveLeagueCommandHandler.cs, líneas 48–55, añade una copia cada vez. LeagueSeasonSnapshotConfiguration.cs impone unicidad por liga. | Verificar el ciclo en SQL Server. Definir si se versionan o reemplazan las copias. Probar la lectura de la clasificación archivada. |
| Media · Doble pulsación | Con respuesta lenta pulsar Crear liga o Crear concurso dos veces. Repetir al solicitar la última plaza desde dos sesiones. | Una operación persistida, cupo respetado y mensaje claro. Probar reintento tras desconexión y error de guardado. |
| Media · Usuarios | Probar correo con espacios, mayúsculas, duplicado, cambio de contraseña, sesión caducada y cuenta con ambos roles. | Comprobar mensajes en español, conservar el formulario tras error y ratificar la portada del doble rol. |
| Media · Móvil | A 320 y 390 px, buscar apellidos largos, desplazar la clasificación y consultar fechas, descartes y acciones sin ratón. | En Chromium, Acciones mantiene sus controles alineados. Verificar en Safari y Chrome táctil la lectura sin pasar el ratón, el foco y el acceso al último botón. |

## Casos transversales pendientes

- Administración. Editar solo la ciudad y comprobar que número y piso permanecen. Dar de baja el último registro de la última página y verificar que se vuelve a una página válida. Probar la protección del último administrador con cuentas ficticias.
- Errores. Simular una respuesta lenta, cerrar el diálogo durante el envío y volver a entrar. Verificar que se informa del estado final sin duplicar la operación. Distinguir credenciales incorrectas de un fallo del servicio y mostrar mensajes útiles en castellano.
- Cobertura. Priorizar pruebas de integración de controladores con base relacional y recorridos completos en móvil. Las simulaciones de componentes no validan por sí solas el diseño táctil.

## Fotos y nombres

La auditoría inicial vio identificadores numéricos en resultados. La rama de fotos ya muestra el nombre junto a la miniatura en la tabla. En Chromium se comprobó la carga desde Mi Perfil, persistencia al recargar, foto en resultados y búsqueda y edición del mismo socio por administración. Después se retiró la imagen ficticia. Falta verificar el título del diálogo de pesaje, los dispositivos físicos y la clasificación con resultados publicados.

## Cobertura declarada por Antigravity

La coordinación comunicó cinco revisiones de código. Gemini Neon revisó portal, roles y móvil. Gemini Helium revisó concursos, pesaje, ligas y archivo en dos grupos. Gemini Carbon revisó socios y usuarios. Gemini Hydrogen examinó errores y cobertura transversal. Las pruebas de navegador y del gestor son comprobaciones separadas de Codex.

Para cada corrección, documentar la decisión del club y crear una prueba que reproduzca el fallo antes del cambio. Aplicar la corrección por separado, repetir el caso y su control válido, y registrar versión y resultado.
