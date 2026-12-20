namespace FishClubAlginet.Infrastructure.Services;

public class TokenSessionValidator : ITokenSessionValidator
{
    private readonly UserManager<IdentityUser> _userManager;

    public TokenSessionValidator(UserManager<IdentityUser> userManager)
    {
        _userManager = userManager;
    }

    public async Task<bool> IsSessionValidAsync(ClaimsPrincipal? principal)
    {
        if (principal is null)
        {
            return false;
        }

        var sub = principal.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;
        var nameIdentifier = principal.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (!string.IsNullOrWhiteSpace(sub) &&
            !string.IsNullOrWhiteSpace(nameIdentifier) &&
            !string.Equals(sub, nameIdentifier, StringComparison.Ordinal))
        {
            return false;
        }

        var userId = !string.IsNullOrWhiteSpace(sub) ? sub : nameIdentifier;
        if (string.IsNullOrWhiteSpace(userId))
        {
            return false;
        }

        var tokenVersion = principal.FindFirst(ApplicationConstants.Authentication.SecurityStampVersionClaimType)?.Value;
        if (string.IsNullOrWhiteSpace(tokenVersion))
        {
            return false;
        }

        var user = await _userManager.FindByIdAsync(userId);
        if (user is null)
        {
            return false;
        }

        if (await _userManager.IsLockedOutAsync(user))
        {
            return false;
        }

        var currentSecurityStamp = await _userManager.GetSecurityStampAsync(user);
        if (string.IsNullOrWhiteSpace(currentSecurityStamp))
        {
            return false;
        }

        return SecurityStampVersionHasher.Verify(user.Id, currentSecurityStamp, tokenVersion);
    }
}
