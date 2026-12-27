# Traslado local a PostgreSQL 16

Utilidad para el inventario del club descrito en [el SDD](../../changes/014-traslado-datos/propuesta.md). Requiere .NET 10 y conectividad a los dos motores. Lee los datos en memoria por tabla y compara filas completas, adecuado para el volumen local. No usar como sincronizador continuo.

1. Hacer copia completa de SQL Server con CHECKSUM y comprobarla con RESTORE VERIFYONLY. Guardar una copia privada del volumen de fotos y de la configuración previa. Conservar la versión anterior de la API.
2. Preparar una base PostgreSQL existente y vacía. Docker Compose local permite arrancar solo el destino con `docker compose up -d postgres`. No iniciar la API antes de la copia. Definir una contraseña propia en el entorno, mantener desactivado SEED_DEMO y evitar que otros procesos escriban durante el corte.
3. Configurar CLUB_SOURCE y CLUB_TARGET en el entorno del proceso con la conexión SQL Server de lectura y la conexión PostgreSQL con permisos de crear esquema y tablas. Evitar incluir secretos en argumentos, historial o repositorio.
4. Ensayar en una base distinta del destino final. Desde la raíz ejecutar lo siguiente.

```sh
dotnet run --project tools/ClubMigration -- --copy
dotnet run --project tools/ClubMigration -- --verify
```

La copia exige un esquema public sin tablas. EF crea las tablas antes de la transacción de datos. Si falla la carga se revierte el contenido y queda el esquema. Usar una base nueva para el siguiente ensayo. La verificación compara los valores de las trece tablas, incluidas bajas, credenciales y eventos. SQL Server almacena fechas con mayor precisión. Se conservan microsegundos UTC y la versión de concurrencia pasa a depender de PostgreSQL. El historial de EF corresponde al nuevo proveedor.

Solo en la copia de ensayo, ejecutar `psql -v ON_ERROR_STOP=1 -f tools/ClubMigration/verify.sql` contra la base adecuada. La prueba contiene los recuentos de este inventario y avanza secuencias incluso al revertir. Ajustar el inventario si cambia el origen.

5. Para el cambio definitivo detener la API anterior, repetir las copias de seguridad y ambos comandos sobre el destino final vacío. Arrancar la nueva API con el mismo volumen de fotos. Verificar el acceso por rol, liga, jornadas, inscripciones y fotos tras reiniciar. Conservar también un volcado de PostgreSQL.
6. Conservar detenido SQL Server con su volumen. Si hay que volver antes de admitir escrituras, detener la API PostgreSQL, arrancar SQL Server y recuperar la imagen y configuración de la API anterior junto al volumen de fotos. Cuando el destino ya tenga escrituras propias, detenerlas y reconciliarlas primero. No usar comandos que eliminen volúmenes.

## Verificación local

El ensayo comprobó el rechazo de un destino ocupado, la reversión ante un error de carga y la generación de claves. El traslado final conservó dos cuentas, dos roles, tres asociaciones de rol, 52 pescadores, una liga, cinco concursos, una inscripción y siete eventos. Las demás tablas de aplicación estaban vacías. Se compararon las filas tras reiniciar la API y se verificó el mismo contenido para los dos perfiles mediante peticiones web. Las fotos siguen en su volumen original.
