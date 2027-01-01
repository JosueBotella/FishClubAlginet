- [x] Documentar `ADR-006` y el expediente SDD `changes/013-migracion-postgresql/`.
- [x] Reemplazar proveedor EF Core (`Npgsql.EntityFrameworkCore.PostgreSQL` `10.0.0`) y configurar `UseNpgsql`.
- [x] Adaptar `Competition.RowVersion` (`uint` → `xmin`), índices filtrados (`"Columna" IS NOT NULL`), `LeagueSeasonSnapshot` (`text`), `UnitOfWorkService` (`PostgresException` `23505`) y `UtcDateTimeConverter`.
- [x] Añadir pruebas unitarias de `UnitOfWorkService` (`23505`, otro error PostgreSQL, concurrencia) y `UtcDateTimeConverter`.
- [x] Regenerar la migración inicial EF Core (`20261227114725_InitialPostgreSql`) y actualizar `docker-compose.yml`, `docker-compose.prod.yml`, `.env.example` y `appsettings.Development.json`.
- [x] Ejecutar pruebas completas, verificar arranque real sobre PostgreSQL 16 y revisar referencias residuales.

## Resultados verificados

- **Compilación (`dotnet build FishClubAlginet.slnx --no-restore`)**: `0 Error(s)`, `9 Warning(s)` (advertencias preexistentes `NU1902`/`NU1903` en `Identity` `10.0.7`).
- **Pruebas unitarias (`dotnet test FishClubAlginet.Tests --no-build`)**: `284 / 284` pasando (`Failed: 0`, `Skipped: 0`).
- **Migración real en PostgreSQL 16 (`postgres:16-alpine` efímero en `127.0.0.1:54329`)**: `20261227114725_InitialPostgreSql` aplicada sin errores; 14 tablas creadas, `SnapshotDataJson` en `text` e índices únicos filtrados verificados (`WHERE ("AssignedSpotNumber" IS NOT NULL)` y `WHERE ("FederationNumber" IS NOT NULL)`).
- **SonarQube**: servicio `UP` (`26.10.0.133078`), pero `pwsh` no está instalado en este entorno Ubuntu para ejecutar `sonar-analysis.ps1` directamente.
- **Referencias residuales a SQL Server**: `git grep` vacío en código fuente y Docker Compose.
