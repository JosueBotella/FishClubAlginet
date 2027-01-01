using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace FishClubAlginet.Infrastructure.Persistence.Converters;

/// <summary>
/// Normalizes all DateTime values to UTC for Npgsql compatibility with
/// PostgreSQL timestamp with time zone columns, preventing runtime errors
/// when DateTimeKind.Unspecified values arrive from HTTP payloads.
/// </summary>
public sealed class UtcDateTimeConverter() : ValueConverter<DateTime, DateTime>(
    toProvider => NormalizeToUtc(toProvider),
    fromProvider => DateTime.SpecifyKind(fromProvider, DateTimeKind.Utc))
{
    public static DateTime NormalizeToUtc(DateTime value) => value.Kind switch
    {
        DateTimeKind.Utc => value,
        DateTimeKind.Local => value.ToUniversalTime(),
        _ => DateTime.SpecifyKind(value, DateTimeKind.Utc)
    };
}
