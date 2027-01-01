using FishClubAlginet.Infrastructure.Services;
namespace FishClubAlginet.Infrastructure.Persistence.Contexts;

public class AppDbContext : IdentityDbContext
{
    public DbSet<Fisherman> Fishermen { get; set; }
    public DbSet<League> Leagues { get; set; }
    public DbSet<CompetitionResult> CompetitionResults { get; set; }
    public DbSet<Competition> Competitions { get; set; }
    public DbSet<LeagueSeasonSnapshot> LeagueSeasonSnapshots { get; set; }
    public DbSet<OutboxMessage> OutboxMessages { get; set; }
    public AppDbContext(DbContextOptions<AppDbContext> context)
        : base(context)
    {
    }

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        base.ConfigureConventions(configurationBuilder);

        configurationBuilder.Properties<DateTime>()
            .HaveConversion<UtcDateTimeConverter>();
    }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        var links = builder.Entity<MemberLink>();
        links.HasKey(x => x.UserId);
        links.HasOne<IdentityUser>().WithOne().HasForeignKey<MemberLink>(x => x.UserId);
        links.HasIndex(x => x.Digest).IsUnique();
        links.Property(x => x.Digest).IsConcurrencyToken();
        links.Property(x => x.Used).IsConcurrencyToken();

        var renewals = builder.Entity<Renewal>();
        renewals.HasKey(x => new { x.FishermanId, x.Type, x.Year });
        renewals.HasOne<Fisherman>().WithMany().HasForeignKey(x => x.FishermanId).OnDelete(DeleteBehavior.Restrict);
        renewals.Property(x => x.Amount).HasPrecision(8, 2);
        
        builder.ApplyConfigurationsFromAssembly(Assembly.GetExecutingAssembly());
    }

    // El interceptor ConvertDomainEventsToOutboxMessagesInterceptor se registra
    // externamente via DI (AddSingleton + AddDbContext((sp, o) => o.AddInterceptors(...)))
    // para permitir inyección de dependencias en el interceptor en el futuro.
}
