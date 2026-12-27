using System.Data;
using System.Data.Common;
using FishClubAlginet.Infrastructure.Persistence.Contexts;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Npgsql;

string[] tables = [
    "AspNetRoles", "AspNetUsers", "AspNetRoleClaims", "AspNetUserClaims",
    "AspNetUserLogins", "AspNetUserRoles", "AspNetUserTokens", "Fishermen",
    "Leagues", "Competitions", "CompetitionResults", "LeagueSeasonSnapshots", "OutboxMessages"
];

var verify = args is ["--verify"];
if (!verify && args is not ["--copy"])
    throw new ArgumentException("Indica --copy o --verify.");
using var source = new SqlConnection(Required("CLUB_SOURCE"));
using var target = new NpgsqlConnection(Required("CLUB_TARGET"));
source.Open();
target.Open();
using var snapshot = source.BeginTransaction(IsolationLevel.Serializable);
var sourceNames = Read(source, snapshot, """
    SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES
    WHERE TABLE_SCHEMA='dbo' AND TABLE_TYPE='BASE TABLE' AND TABLE_NAME <> '__EFMigrationsHistory'
    """);
if (!tables.ToHashSet().SetEquals(sourceNames.Rows.Cast<DataRow>().Select(r => (string)r[0])))
    throw new InvalidOperationException("Inventario SQL Server incompatible.");

if (!verify)
{
    using var check = new NpgsqlCommand("SELECT count(*) FROM pg_tables WHERE schemaname='public'", target);
    if ((long)check.ExecuteScalar()! != 0)
        throw new InvalidOperationException("Destino no vacío. Usa otra base de datos o --verify.");
    using var db = new AppDbContext(new DbContextOptionsBuilder<AppDbContext>().UseNpgsql(target).Options);
    db.Database.Migrate();
}

using var tx = target.BeginTransaction(IsolationLevel.Serializable);
foreach (var table in tables)
{
    var data = Read(source, snapshot, $"SELECT * FROM dbo.[{table}]");
    var names = data.Columns.Cast<DataColumn>().Select(c => c.ColumnName)
        .Where(name => table != "Competitions" || name != "RowVersion").ToArray();
    string quoted = Quote(table);
    if (!verify)
    {
        var fields = string.Join(", ", names.Select(Quote));
        var placeholders = string.Join(", ", names.Select((_, i) => "$" + (i + 1)));
        using var insert = new NpgsqlCommand($"INSERT INTO {quoted} ({fields}) VALUES ({placeholders})", target, tx);
        foreach (DataRow row in data.Rows)
        {
            insert.Parameters.Clear();
            foreach (var name in names)
                insert.Parameters.Add(new NpgsqlParameter { Value = Normalize(row[name]) });
            insert.ExecuteNonQuery();
        }
        if (table is "Fishermen" or "AspNetUserClaims" or "AspNetRoleClaims")
        {
            int next = checked(data.Rows.Cast<DataRow>().Select(r => (int)r["Id"]).DefaultIfEmpty().Max() + 1);
            using var restart = new NpgsqlCommand($"ALTER TABLE {quoted} ALTER COLUMN \"Id\" RESTART WITH {next}", target, tx);
            restart.ExecuteNonQuery();
        }
    }

    var copy = Read(target, tx, $"SELECT * FROM {quoted}");
    if (copy.Rows.Count != data.Rows.Count ||
        !names.ToHashSet().SetEquals(copy.Columns.Cast<DataColumn>().Select(c => c.ColumnName)))
        throw new InvalidOperationException($"Esquema o recuento diferente en {table}.");

    // Identity has composite keys. Compare complete rows in memory, without logging user data.
    var remaining = copy.Rows.Cast<DataRow>().ToList();
    foreach (DataRow row in data.Rows)
    {
        int index = remaining.FindIndex(candidate => names.All(n => Equals(Normalize(row[n]), Normalize(candidate[n]))));
        if (index < 0) throw new InvalidOperationException($"Fila diferente en {table}.");
        remaining.RemoveAt(index);
    }
    Console.WriteLine($"{table} {data.Rows.Count} OK");
}
tx.Commit();
snapshot.Commit();

static string Required(string key) => Environment.GetEnvironmentVariable(key)
    ?? throw new InvalidOperationException($"Falta {key}.");
static string Quote(string name) => "\"" + name.Replace("\"", "\"\"") + "\"";

static object Normalize(object value) => value switch
{
    DateTimeOffset offset => Normalize(offset.UtcDateTime),
    DateTime date => new DateTime(date.Ticks - date.Ticks % 10, DateTimeKind.Utc),
    TimeSpan time => TimeSpan.FromTicks(time.Ticks - time.Ticks % 10),
    _ => value
};

static DataTable Read(DbConnection connection, DbTransaction transaction, string sql)
{
    using var command = connection.CreateCommand();
    command.Transaction = transaction;
    command.CommandText = sql;
    using var reader = command.ExecuteReader();
    var result = new DataTable();
    result.Load(reader);
    return result;
}
