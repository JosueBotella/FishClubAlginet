namespace FishClubAlginet.Infrastructure.Services;

public class AuthService : IAuthService
{
    private readonly UserManager<IdentityUser> _userManager;
    private readonly IConfiguration _configuration;

    public AuthService(UserManager<IdentityUser> userManager, IConfiguration configuration)
    {
        _userManager = userManager;
        _configuration = configuration;
    }

    public async Task<IdentityResult> RegisterAsync(RegisterUserDto registerDto)
    {
        var user = new IdentityUser { UserName = registerDto.Email, Email = registerDto.Email };
        return await _userManager.CreateAsync(user, registerDto.Password);
    }

    public async Task<string?> LoginAsync(LoginDto loginDto)
    {
        var identifier = (!string.IsNullOrWhiteSpace(loginDto.UserName) ? loginDto.UserName : (loginDto.Email ?? string.Empty)).Trim();
        var user = await _userManager.FindByEmailAsync(identifier)
                   ?? await _userManager.FindByNameAsync(identifier);

        if (user is null || await _userManager.IsLockedOutAsync(user))
        {
            return null;
        }

        if (!await _userManager.CheckPasswordAsync(user, loginDto.Password))
        {
            return null;
        }

        return await GenerateJwtTokenAsync(user);
    }


    public async Task<IdentityResult> ChangePasswordAsync(string userId, string currentPassword, string newPassword)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user is null)
        {
            return IdentityResult.Failed(new IdentityError
            {
                Code = "UserNotFound",
                Description = "User not found."
            });
        }

        return await _userManager.ChangePasswordAsync(user, currentPassword, newPassword);
    }

    internal async Task<string?> GenerateJwtTokenAsync(IdentityUser user)
    {
        var securityStamp = await _userManager.GetSecurityStampAsync(user);
        if (string.IsNullOrWhiteSpace(securityStamp))
        {
            var stampUpdateResult = await _userManager.UpdateSecurityStampAsync(user);
            if (!stampUpdateResult.Succeeded)
            {
                return null;
            }

            securityStamp = await _userManager.GetSecurityStampAsync(user);
            if (string.IsNullOrWhiteSpace(securityStamp))
            {
                return null;
            }
        }

        var jwtSettings = _configuration.GetSection(ApplicationConstants.Authentication.JwtSection);
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings["SecretKey"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id),
            new Claim(JwtRegisteredClaimNames.Email, user.Email!),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            new Claim(ClaimTypes.NameIdentifier, user.Id),
            new Claim(
                ApplicationConstants.Authentication.SecurityStampVersionClaimType,
                SecurityStampVersionHasher.ComputeHash(user.Id, securityStamp))
        };

        var roles = await _userManager.GetRolesAsync(user);
        claims.AddRange(roles.Select(role => new Claim("role", role)));

        var token = new JwtSecurityToken(
            issuer: jwtSettings["Issuer"],
            audience: jwtSettings["Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(double.Parse(jwtSettings["DurationInMinutes"]!, CultureInfo.InvariantCulture)),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
