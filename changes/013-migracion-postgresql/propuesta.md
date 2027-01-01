# Migración de base de datos a PostgreSQL (Npgsql)

Josué aprobó el 27 de diciembre de 2026 reemplazar SQL Server 2022 por PostgreSQL en FishClubAlginet para habilitar el despliegue en Google Cloud dentro de los créditos de Google AI Pro (Cloud SQL `db-f1-micro`) o en proveedores PostgreSQL gratuitos, partiendo de la rama `codex/empates-punto` (`89dc47b`).

## Alcance

- Reemplazo total del proveedor EF Core (`Microsoft.EntityFrameworkCore.SqlServer` → `Npgsql.EntityFrameworkCore.PostgreSQL`).
- Adaptación de concurrencia optimista (`Competition.RowVersion` → `xmin`), índices filtrados, tipo `text` para snapshots, traducción de violación de unicidad (`23505`) en `UnitOfWorkService` y normalización UTC de `DateTime` para Npgsql.
- Regeneración de la migración inicial para PostgreSQL y actualización de Docker Compose (`docker-compose.yml`, `docker-compose.prod.yml`), `.env.example` y `appsettings.Development.json`.
- Registro de [ADR-006](../../adr/ADR-006-migracion-motor-bd-postgresql.md) y pruebas unitarias/verificación sobre PostgreSQL real.

## Fuera de alcance

- Migración de `ProfilePhotoStore` a Google Cloud Storage y disparo de `ProcessOutboxMessagesJob` vía Cloud Scheduler (fase 2 de despliegue en Cloud Run).
- Cambios en reglas de negocio o contratos HTTP públicos.

[Plan](plan.md) · [Verificación](tareas.md)
