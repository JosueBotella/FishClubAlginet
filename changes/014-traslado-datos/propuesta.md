# Traslado local de SQL Server a PostgreSQL

Completar el cambio 013 conservando los datos del club y el volumen de fotos. No publicar servicios externos. Conservar SQL Server y una copia verificada para volver atrás. Hacer un ensayo independiente antes de cambiar la API local.

## Aceptación y pruebas

1. Inventariar tablas y filas de origen. Rechazar esquemas incompatibles y una base de destino con datos antes de insertar. Si se intenta repetir la carga, los registros existentes deben quedar intactos.
2. En PostgreSQL 16 crear el esquema con EF sin sembrar datos. Copiar todas las filas de negocio, Identity, bajas y eventos en orden de dependencias. Conservar identificadores, vínculos, fechas UTC, importes y credenciales existentes sin exponerlas. Comparar los valores de todas las filas antes de confirmar. Solo el historial de migraciones y las versiones de concurrencia son propios del motor. PostgreSQL guarda microsegundos.
3. Reiniciar las secuencias de identidad tras insertar claves explícitas. Probar una inserción temporal y revertirla. Si falla la comparación, revertir la carga completa.
4. Suspender escrituras para el corte final. Comprobar liga, cinco concursos, inscripciones, usuarios y fotografías, también tras reiniciar la API. No restablecer cuentas ni generar datos de prueba en bases migradas.
5. Ante errores previos a la reapertura, detener el destino y volver a arrancar los servicios originales. Tras aceptar nuevas escrituras, reconciliar los cambios antes de volver atrás.
