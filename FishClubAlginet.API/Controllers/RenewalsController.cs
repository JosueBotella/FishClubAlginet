using System.Globalization;
using System.ComponentModel.DataAnnotations;

namespace FishClubAlginet.API.Controllers;

[ApiController, Route("api/fishermen/{id:int}/renewals")]
[Authorize(Roles = ApplicationConstants.Roles.Admin)]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public class RenewalsController(AppDbContext db) : ControllerBase
{
    public record Entry([Required] DateOnly? Date, [Required] string Amount, string? Notes, IFormFile? Receipt);

    [HttpGet]
    public async Task<IActionResult> List(int id)
    {
        var current = await db.Fishermen.Where(x => x.Id == id)
            .Select(x => new { x.FederationLicense, x.RegionalLicense }).SingleOrDefaultAsync();
        if (current == null) return NotFound();
        var history = await db.Set<Renewal>().Where(x => x.FishermanId == id)
            .OrderByDescending(x => x.Year).ThenBy(x => x.Type)
            .Select(x => new { x.Year, x.Type, x.Date, x.Amount, x.Notes, x.MediaType }).ToListAsync();
        return Ok(new { current, history });
    }

    [HttpPut("{type}/{year:int}")]
    [RequestSizeLimit(6 * 1024 * 1024)]
    public async Task<IActionResult> Save(int id, string type, int year, [FromForm] Entry entry)
    {
        if (!decimal.TryParse(entry.Amount.Replace(',', '.'), NumberStyles.AllowDecimalPoint,
                CultureInfo.InvariantCulture, out var amount)
            || !Renewal.Valid(type, year, amount, entry.Notes) || entry.Date == null) return BadRequest();
        if (!await db.Fishermen.AnyAsync(x => x.Id == id && !x.IsDeleted)) return NotFound();
        var rows = db.Set<Renewal>();
        var row = await rows.FindAsync(id, type, year);
        if (row == null)
        {
            row = new Renewal { FishermanId = id, Type = type, Year = year };
            rows.Add(row);
        }
        if (entry.Receipt is { } file)
        {
            if (file.Length is 0 or > 5242880) return BadRequest();
            using var buffer = new MemoryStream();
            await file.CopyToAsync(buffer);
            var bytes = buffer.ToArray();
            if (Renewal.ReceiptType(bytes) is not string mediaType) return BadRequest();
            row.MediaType = mediaType;
            row.Receipt = bytes;
        }
        row.Date = entry.Date.Value;
        row.Amount = amount;
        row.Notes = entry.Notes?.Trim();
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpGet("{type}/{year:int}/receipt")]
    public async Task<IActionResult> Download(int id, string type, int year)
    {
        var row = await db.Set<Renewal>().FindAsync(id, type, year);
        if (row?.Receipt == null || row.MediaType == null) return NotFound();
        Response.Headers.XContentTypeOptions = "nosniff";
        var extension = row.MediaType.Split('/')[1];
        return File(row.Receipt, row.MediaType, $"licencia-{year}-{type}.{extension}");
    }
}
