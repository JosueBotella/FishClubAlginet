using System.ComponentModel.DataAnnotations;

namespace FishClubAlginet.API.Controllers;

[ApiController, Route("api/account/access")]
public class MemberAccessController(AccessQueue queue, MemberLinks links) : ControllerBase
{
    public record RequestLink([Required, EmailAddress, MaxLength(254)] string Email);
    public record ConfirmLink([Required, StringLength(64, MinimumLength = 64)] string Token);

    [HttpGet]
    public IActionResult Status() => Ok(new { queue.Enabled });

    [HttpPost]
    [Microsoft.AspNetCore.RateLimiting.EnableRateLimiting("email")]
    public IActionResult RequestAccess(RequestLink request)
    {
        queue.Enqueue(request.Email);
        return Accepted();
    }

    [HttpPost("confirm")]
    public async Task<IActionResult> Confirm(ConfirmLink request)
    {
        var token = queue.Enabled ? await links.Confirm(request.Token) : null;
        return token == null ? BadRequest() : Ok(new { token });
    }
}
