using ErrorOr;
using FishClubAlginet.Infrastructure.Persistence.Contexts;
using FishClubAlginet.Infrastructure.Persistence.Converters;
using FishClubAlginet.Infrastructure.Services;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace FishClubAlginet.Tests.Infrastructure.Services;

public class UnitOfWorkServiceTests
{
    private sealed class ThrowingAppDbContext(
        DbContextOptions<AppDbContext> options,
        Exception exceptionToThrow) : AppDbContext(options)
    {
        public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
            => Task.FromException<int>(exceptionToThrow);
    }

    private static ThrowingAppDbContext CreateThrowingContext(Exception exception)
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase($"UoW_{Guid.NewGuid()}")
            .Options;

        return new ThrowingAppDbContext(options, exception);
    }

    [Fact]
    public async Task SaveChangesAsync_WhenPostgresUniqueViolation_ReturnsConflict()
    {
        var pgEx = new PostgresException("duplicate key", "ERROR", "ERROR", PostgresErrorCodes.UniqueViolation);
        var dbEx = new DbUpdateException("Save failed", pgEx);
        using var context = CreateThrowingContext(dbEx);
        var sut = new UnitOfWorkService(context);

        var result = await sut.SaveChangesAsync();

        result.IsError.Should().BeTrue();
        result.FirstError.Type.Should().Be(ErrorType.Conflict);
        result.FirstError.Code.Should().Be("Database.UniqueConstraintViolation");
    }

    [Fact]
    public async Task SaveChangesAsync_WhenOtherPostgresError_ReturnsSaveFailure()
    {
        var pgEx = new PostgresException("foreign key violation", "ERROR", "ERROR", PostgresErrorCodes.ForeignKeyViolation);
        var dbEx = new DbUpdateException("Save failed", pgEx);
        using var context = CreateThrowingContext(dbEx);
        var sut = new UnitOfWorkService(context);

        var result = await sut.SaveChangesAsync();

        result.IsError.Should().BeTrue();
        result.FirstError.Type.Should().Be(ErrorType.Failure);
        result.FirstError.Code.Should().Be("Database.SaveFailure");
    }

    [Fact]
    public async Task SaveChangesAsync_WhenConcurrencyException_ReturnsConcurrencyConflict()
    {
        using var context = CreateThrowingContext(new DbUpdateConcurrencyException("Conflict"));
        var sut = new UnitOfWorkService(context);

        var result = await sut.SaveChangesAsync();

        result.IsError.Should().BeTrue();
        result.FirstError.Type.Should().Be(ErrorType.Conflict);
        result.FirstError.Code.Should().Be("Database.Concurrency");
    }

    [Fact]
    public void NormalizeToUtc_WhenUnspecified_PreservesWallClockAndMarksUtc()
    {
        var unspecified = new DateTime(1994, 7, 5, 16, 23, 42, DateTimeKind.Unspecified);

        var normalized = UtcDateTimeConverter.NormalizeToUtc(unspecified);

        normalized.Kind.Should().Be(DateTimeKind.Utc);
        normalized.Year.Should().Be(1994);
        normalized.Month.Should().Be(7);
        normalized.Day.Should().Be(5);
        normalized.Hour.Should().Be(16);
        normalized.Minute.Should().Be(23);
        normalized.Second.Should().Be(42);
    }

    [Fact]
    public void NormalizeToUtc_WhenUtc_ReturnsSameValue()
    {
        var utc = new DateTime(2026, 12, 27, 10, 0, 0, DateTimeKind.Utc);

        var normalized = UtcDateTimeConverter.NormalizeToUtc(utc);

        normalized.Should().Be(utc);
        normalized.Kind.Should().Be(DateTimeKind.Utc);
    }

    [Fact]
    public void NormalizeToUtc_WhenLocal_ConvertsToUtc()
    {
        var local = new DateTime(2026, 12, 27, 10, 0, 0, DateTimeKind.Local);

        var normalized = UtcDateTimeConverter.NormalizeToUtc(local);

        normalized.Kind.Should().Be(DateTimeKind.Utc);
        normalized.Should().Be(local.ToUniversalTime());
    }
}
