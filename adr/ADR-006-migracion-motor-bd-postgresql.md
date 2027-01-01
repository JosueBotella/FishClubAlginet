# ADR-006: Migración del motor relacional de SQL Server 2022 a PostgreSQL (Npgsql)

- **Estado:** Aceptado
- **Fecha:** 2026-12-27
- **Ámbito:** `FishClubAlginet.Core`, `FishClubAlginet.Infrastructure`, `FishClubAlginet.API`, Docker y despliegue en Google Cloud

## Contexto

FishClubAlginet utilizaba SQL Server 2022 mediante `Microsoft.EntityFrameworkCore.SqlServer`. Al evaluar el despliegue en producción sobre Google Cloud dentro de los créditos mensuales de Google AI Pro (10 USD/mes) o en capa gratuita:

- **Cloud SQL for SQL Server** exige instancias con núcleos dedicados (no admite `db-f1-micro`), situando el coste mínimo en torno a 45–95 USD/mes incluso usando licencia Express gratuita.
- Una máquina virtual `e2-micro` de la capa Always Free de Compute Engine dispone únicamente de 1 GB de RAM, insuficiente para ejecutar SQL Server 2022 (mínimo 2 GB).

Además, gracias a Clean Architecture y al patrón `IUnitOfWork` (`ADR-002`), las dependencias específicas de SQL Server están aisladas en la capa de infraestructura y en un único token de concurrencia en `Competition`.

## Decisión

Sustituir por completo SQL Server por **PostgreSQL** (`postgres:16-alpine` en Docker local/producción) utilizando el proveedor oficial **`Npgsql.EntityFrameworkCore.PostgreSQL`** alineado con .NET 10 / EF Core 10:

1. Reemplazar `Microsoft.EntityFrameworkCore.SqlServer` por `Npgsql.EntityFrameworkCore.PostgreSQL` y `UseSqlServer` por `UseNpgsql`.
2. Sustituir `Competition.RowVersion` (`byte[]`) por `uint RowVersion` mapeado con `.IsRowVersion()` a la columna de sistema `xmin` de PostgreSQL, manteniendo `Core` libre de dependencias de infraestructura.
3. Adaptar los índices únicos filtrados (`CompetitionResultConfiguration` y `FishermanConfiguration`) a comillas dobles estándar PostgreSQL (`"Columna" IS NOT NULL`) y `LeagueSeasonSnapshot.SnapshotDataJson` de `nvarchar(max)` a `text`.
4. Traducir en `UnitOfWorkService` la excepción `PostgresException` con `SqlState == PostgresErrorCodes.UniqueViolation` (`"23505"`) a `Database.UniqueConstraintViolation`, preservando el contrato `ErrorOr<int>` sin cambios en `Application`.
5. Normalizar las fechas `DateTime` mediante convenciones EF Core en `AppDbContext` (`UtcDateTimeConverter`) para evitar errores en tiempo de ejecución de Npgsql por `DateTimeKind.Unspecified` en columnas `timestamp with time zone`.
6. Regenerar una migración inicial limpia específica de PostgreSQL y actualizar `docker-compose.yml`, `docker-compose.prod.yml`, `.env.example` y `appsettings.Development.json`.

## Alternativas descartadas

- **Mantener SQL Server en Cloud SQL:** inviable por coste mensual (excede con creces los créditos de Google AI Pro).
- **SQL Server en VM `e2-micro` Always Free:** inviable técnicamente por restricción de RAM.
- **Soporte dual (SQL Server + PostgreSQL simultáneos):** duplica migraciones, configuraciones de concurrencia, tipos de columna y matriz de pruebas sin aportar beneficio real al club.
- **Híbrido con Azure SQL Free:** viable si se quisiera mantener SQL Server, pero fragmenta la infraestructura fuera de Google Cloud.

## Consecuencias

- **Positivas:** Permite desplegar todo el stack en Google Cloud dentro de los 10 USD/mes de Google AI Pro (Cloud SQL `db-f1-micro` + Cloud Run + Firebase Hosting) o a coste cero con proveedores PostgreSQL gratuitos (Neon / Supabase); reduce el consumo de memoria y el tiempo de arranque en desarrollo local.
- **Asumidas:** Las bases de datos locales previas de SQL Server no se migran en caliente; al levantar el nuevo contenedor PostgreSQL, `DbInitializer` aplica la migración inicial y genera roles, cuentas y semillas automáticamente.
