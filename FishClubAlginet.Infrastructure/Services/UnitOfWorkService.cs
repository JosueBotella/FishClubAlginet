namespace FishClubAlginet.Infrastructure.Services;

/// <summary>
/// Implementación mínima del Unit of Work sobre el AppDbContext scoped.
/// - No crea repositorios: el contenedor de DI ya inyecta IGenericRepository&lt;,&gt;
///   compartiendo el mismo DbContext de la petición.
/// - No hace Dispose del DbContext: su ciclo de vida pertenece al contenedor de DI.
/// </summary>
public sealed class UnitOfWorkService(AppDbContext context) : IUnitOfWork
{
    public async Task<ErrorOr<int>> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            return await context.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException ex)
            when (ex.InnerException is PostgresException pgEx
                  && pgEx.SqlState == PostgresErrorCodes.UniqueViolation)
        {
            // 23505 = unique_violation (UNIQUE constraint or unique index)
            return Error.Conflict(
                code: "Database.UniqueConstraintViolation",
                description: "A record with these unique values already exists.");
        }
        catch (DbUpdateConcurrencyException)
        {
            return Error.Conflict(
                code: "Database.Concurrency",
                description: "The record was modified by another process. Reload and try again.");
        }
        catch (DbUpdateException)
        {
            return Error.Failure(
                code: "Database.SaveFailure",
                description: "Failed to save the record. Please try again.");
        }
        // Otras excepciones (errores de programación, fallos de red, etc.) se
        // propagan: las captura el ExceptionHandler global de la API.
    }
}
