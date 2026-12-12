namespace FishClubAlginet.Infrastructure.Services;

public static class SecurityStampVersionHasher
{
    private const string HashDomainPrefix = "fishclub:ssv:v1";

    public static string ComputeHash(string userId, string securityStamp)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);
        ArgumentException.ThrowIfNullOrWhiteSpace(securityStamp);

        var payload = $"{HashDomainPrefix}:{userId}:{securityStamp}";
        var hashBytes = SHA256.HashData(Encoding.UTF8.GetBytes(payload));
        return Base64UrlEncoder.Encode(hashBytes);
    }

    public static bool Verify(string userId, string securityStamp, string? claimedVersion)
    {
        if (string.IsNullOrWhiteSpace(userId) ||
            string.IsNullOrWhiteSpace(securityStamp) ||
            string.IsNullOrWhiteSpace(claimedVersion))
        {
            return false;
        }

        var expectedBytes = Encoding.UTF8.GetBytes(ComputeHash(userId, securityStamp));
        var claimedBytes = Encoding.UTF8.GetBytes(claimedVersion);

        return CryptographicOperations.FixedTimeEquals(expectedBytes, claimedBytes);
    }
}
