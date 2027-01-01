namespace FishClubAlginet.Infrastructure.Persistence.Contexts;

public sealed class MemberLink
{
    public required string UserId { get; set; }
    public required string Digest { get; set; }
    public DateTime Issued { get; set; }
    public required string Stamp { get; set; }
    public required string Email { get; set; }
    public int FishermanId { get; set; }
    public bool Used { get; set; }
}
