namespace FishClubAlginet.API.Controllers;

[ApiController, Route("api/photos")]
[Authorize(Roles = $"{ApplicationConstants.Roles.Admin},{ApplicationConstants.Roles.Fisherman}")]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class PhotosController(AppDbContext db, ProfilePhotoStore store) : ControllerBase
{
    private bool Admin => User.IsInRole(ApplicationConstants.Roles.Admin);
    private string? Account => User.FindFirstValue(ClaimTypes.NameIdentifier);

    public record Photo(string? Name, byte[]? Data);

    [HttpPost("lookup")]
    public async Task<IActionResult> Lookup(string[] keys, CancellationToken token)
    {
        if (Account is not { } account) return Unauthorized();
        if (keys.Length > 50 || keys.Any(string.IsNullOrWhiteSpace)) return BadRequest();
        var ids = keys.Select(k => int.TryParse(k, out var id) ? id : 0).ToArray();
        var users = keys.Where(k => k.StartsWith("user:")).Select(k => k[5..]).ToList();
        if (users.Count > 0 && !Admin) return Forbid();
        if (keys.Contains("me")) users.Add(account);
        var members = await db.Fishermen.AsNoTracking()
            .Where(f => !f.IsDeleted && (ids.Contains(f.Id) || users.Contains(f.UserId!)))
            .Select(f => new { f.Id, f.UserId, f.FirstName, f.LastName }).ToListAsync(token);
        var result = new Dictionary<string, Photo>();
        foreach (var key in keys.Distinct())
        {
            var user = key == "me" ? account : key.StartsWith("user:") ? key[5..] : null;
            var member = members.FirstOrDefault(f => user != null ? f.UserId == user : f.Id.ToString() == key);
            if (member == null && user == null) continue;
            var storageKey = member == null ? $"user:{user}" : $"member:{member.Id}";
            result[key] = new Photo(member == null ? null : $"{member.FirstName} {member.LastName}",
                await store.ReadAsync(storageKey, token));
        }
        return Ok(result);
    }

    [HttpPut("{key}"), HttpDelete("{key}")]
    [RequestSizeLimit(262144)]
    public async Task<IActionResult> Change(string key, CancellationToken token)
    {
        if (Account is not { } account) return Unauthorized();
        string storageKey;
        if (key == "me")
        {
            var id = await db.Fishermen.Where(f => !f.IsDeleted && f.UserId == account)
                .Select(f => (int?)f.Id).FirstOrDefaultAsync(token);
            storageKey = id.HasValue ? $"member:{id}" : $"user:{account}";
        }
        else
        {
            if (!Admin) return Forbid();
            if (!int.TryParse(key, out var id) || !await db.Fishermen.AnyAsync(f => !f.IsDeleted && f.Id == id, token))
                return NotFound();
            storageKey = $"member:{id}";
        }
        if (HttpMethods.IsDelete(Request.Method))
        {
            store.Delete(storageKey);
            return NoContent();
        }
        if (Request.ContentType != "image/jpeg") return StatusCode(415);
        using var buffer = new MemoryStream();
        await Request.Body.CopyToAsync(buffer, token);
        var photo = ProfilePhotoStore.Normalize(buffer.ToArray());
        if (photo == null) return BadRequest();
        await store.SaveAsync(storageKey, photo, token);
        return NoContent();
    }
}
