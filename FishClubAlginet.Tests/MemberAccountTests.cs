using FishClubAlginet.Infrastructure.Persistence.Constants;

namespace FishClubAlginet.Tests;

public class MemberAccountTests
{
    [Fact]
    public async Task DemoAccountsKeepTheirUniqueMemberAfterReseeding()
    {
        await using var db = new AppDbContext(new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        var admin = new IdentityUser { Email = SeedConstants.DefaultAdminEmail };
        var member = new IdentityUser { Email = SeedConstants.DefaultFishermanEmail };
        db.Users.AddRange(admin, member);
        await db.SaveChangesAsync();
        await FishermanSeed.SeedAsync(db);
        await FishermanSeed.SeedAsync(db);
        Assert.Equal(26, (await db.Fishermen.SingleAsync(x => x.UserId == admin.Id)).Id);
        Assert.Equal(2, (await db.Fishermen.SingleAsync(x => x.UserId == member.Id)).Id);
        Assert.Contains(db.Model.FindEntityType(typeof(Fisherman))!.GetIndexes(),
            i => i.IsUnique && i.Properties.Count == 1 && i.Properties[0].Name == nameof(Fisherman.UserId));
    }
}
