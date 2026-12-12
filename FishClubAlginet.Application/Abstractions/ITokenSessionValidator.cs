namespace FishClubAlginet.Application.Abstractions;

public interface ITokenSessionValidator
{
    Task<bool> IsSessionValidAsync(ClaimsPrincipal? principal);
}
