Sustituir el proveedor de EF Core de SQL Server por `Npgsql.EntityFrameworkCore.PostgreSQL` manteniendo intactos los contratos `ErrorOr<int>` y las fronteras Clean Architecture (`ADR-002` y `ADR-006`).

1. Cambiar el paquete NuGet en `FishClubAlginet.Infrastructure` y `UseNpgsql` en `FishClubAlginet.API/Program.cs`.
2. Cambiar `Competition.RowVersion` de `byte[]` a `uint` mapeado con `.IsRowVersion()` (columna `xmin` en PostgreSQL).
3. Adaptar filtros de índices únicos (`CompetitionResultConfiguration`, `FishermanConfiguration`) y tipo `text` en `LeagueSeasonSnapshotConfiguration`.
4. Capturar `PostgresException` con `PostgresErrorCodes.UniqueViolation` (`"23505"`) en `UnitOfWorkService`, añadiendo pruebas unitarias dedicadas.
5. Configurar en `AppDbContext.ConfigureConventions` un conversor UTC para `DateTime` y `DateTime?` que evite fallos de Npgsql ante fechas `DateTimeKind.Unspecified` procedentes del frontend (`DateOfBirth`, `Competition.Date`).
6. Eliminar las migraciones T-SQL anteriores y generar una migración inicial limpia para PostgreSQL (`InitialPostgreSql`).
7. Actualizar `docker-compose.yml`, `docker-compose.prod.yml`, `.env.example` y `appsettings.Development.json` a `postgres:16-alpine` con healthcheck `pg_isready`.
8. Verificar con la batería `dotnet test FishClubAlginet.Tests`, compilación de la API y prueba de arranque real contra PostgreSQL.
