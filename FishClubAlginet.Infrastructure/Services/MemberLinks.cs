using System.Security.Cryptography;

namespace FishClubAlginet.Infrastructure.Services;

public sealed class MemberLinks(AppDbContext db, UserManager<IdentityUser> users,
    AuthService auth, IAccessEmailSender sender, TimeProvider clock)
{
    private static string Digest(string token) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));

    private async Task<int?> Member(IdentityUser? user)
    {
        if (user?.Email == null || string.IsNullOrEmpty(user.SecurityStamp)
            || await users.IsLockedOutAsync(user)
            || !await users.IsInRoleAsync(user, ApplicationConstants.Roles.Fisherman)
            || await users.IsInRoleAsync(user, ApplicationConstants.Roles.Admin)) return null;
        var ids = await db.Fishermen.Where(x => !x.IsDeleted && x.UserId == user.Id)
            .Select(x => x.Id).Take(2).ToListAsync();
        return ids.Count == 1 ? ids[0] : null;
    }

    public async Task Request(string email, Uri origin)
    {
        var user = await users.FindByEmailAsync(email.Trim());
        if (user?.Email == null || await Member(user) is not int id) return;
        var now = clock.GetUtcNow().UtcDateTime;
        var links = db.Set<MemberLink>();
        var link = await links.FindAsync(user.Id);
        if (link != null && link.Issued.AddMinutes(1) > now) return;

        var token = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
        var next = new MemberLink
        {
            UserId = user.Id, Issued = now, Digest = Digest(token),
            Email = user.Email, Stamp = user.SecurityStamp!, FishermanId = id
        };
        if (link == null) links.Add(next);
        else db.Entry(link).CurrentValues.SetValues(next);
        try { await db.SaveChangesAsync(); }
        catch (DbUpdateConcurrencyException) { return; }
        catch (DbUpdateException e) when (e.InnerException is PostgresException { SqlState: "23505" }) { return; }

        await sender.SendAsync(user.Email, new Uri(origin, "/login#access=" + token));
    }

    public async Task<string?> Confirm(string token)
    {
        if (token.Length != 64) return null;
        var digest = Digest(token);
        var link = await db.Set<MemberLink>().SingleOrDefaultAsync(x => x.Digest == digest && !x.Used);
        if (link == null || link.Issued.AddMinutes(10) <= clock.GetUtcNow().UtcDateTime) return null;
        var user = await users.FindByIdAsync(link.UserId);
        if (user == null || user.SecurityStamp != link.Stamp || user.Email != link.Email
            || await Member(user) != link.FishermanId) return null;
        link.Used = true;
        try { await db.SaveChangesAsync(); }
        catch (DbUpdateConcurrencyException) { return null; }
        return await auth.GenerateJwtTokenAsync(user);
    }
}
