using FishClubAlginet.Contracts.Dtos.Common;
using FishClubAlginet.Contracts.Dtos.Responses.Users;

namespace FishClubAlginet.Infrastructure.Services;

public class UserManagementService : IUserManagementService
{
    private readonly UserManager<IdentityUser> _userManager;

    public UserManagementService(UserManager<IdentityUser> userManager)
    {
        _userManager = userManager;
    }

    public async Task<IList<UserDto>> GetAllUsersAsync()
    {
        var users = _userManager.Users.ToList();
        var result = new List<UserDto>();

        foreach (var user in users)
        {
            var roles = await _userManager.GetRolesAsync(user);
            var isLockedOut = await _userManager.IsLockedOutAsync(user);
            result.Add(new UserDto(user.Id, user.Email!, isLockedOut, roles));
        }

        return result;
    }

    public async Task<PaginatedResult<UserDto>> GetUsersPagedAsync(int skip, int take, string? search)
    {
        var query = _userManager.Users.AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.ToUpperInvariant();
            query = query.Where(u => u.NormalizedEmail!.Contains(term));
        }

        var totalCount = await query.CountAsync();
        var users = await query
            .OrderBy(u => u.Email)
            .Skip(skip)
            .Take(take)
            .ToListAsync();

        var result = new List<UserDto>();
        foreach (var user in users)
        {
            var roles = await _userManager.GetRolesAsync(user);
            var isLockedOut = await _userManager.IsLockedOutAsync(user);
            result.Add(new UserDto(user.Id, user.Email!, isLockedOut, roles));
        }

        return new PaginatedResult<UserDto>(result, totalCount);
    }

    public async Task<IdentityResult> BlockUserAsync(string userId)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user is null)
            return IdentityResult.Failed(new IdentityError
            {
                Code = "UserNotFound",
                Description = $"User with id '{userId}' was not found."
            });

        var previousLockoutEnabled = user.LockoutEnabled;
        var previousLockoutEnd = user.LockoutEnd;
        var previousSecurityStamp = user.SecurityStamp;

        user.LockoutEnabled = true;
        user.LockoutEnd = DateTimeOffset.MaxValue;
        user.SecurityStamp = GenerateSecurityStamp(previousSecurityStamp);

        var result = await _userManager.UpdateAsync(user);
        if (!result.Succeeded)
        {
            user.LockoutEnabled = previousLockoutEnabled;
            user.LockoutEnd = previousLockoutEnd;
            user.SecurityStamp = previousSecurityStamp;
        }

        return result;
    }

    private static string GenerateSecurityStamp(string? previousSecurityStamp)
    {
        string newStamp;
        do
        {
            newStamp = Base64UrlEncoder.Encode(RandomNumberGenerator.GetBytes(32));
        } while (string.Equals(newStamp, previousSecurityStamp, StringComparison.Ordinal));

        return newStamp;
    }

    public async Task<IdentityResult> UnblockUserAsync(string userId)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user is null)
            return IdentityResult.Failed(new IdentityError
            {
                Code = "UserNotFound",
                Description = $"User with id '{userId}' was not found."
            });

        return await _userManager.SetLockoutEndDateAsync(user, null);
    }

    public async Task<IdentityResult> AssignRoleAsync(string userId, string role)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user is null)
            return IdentityResult.Failed(new IdentityError
            {
                Code = "UserNotFound",
                Description = $"User with id '{userId}' was not found."
            });

        if (await _userManager.IsInRoleAsync(user, role))
            return IdentityResult.Success;

        return await _userManager.AddToRoleAsync(user, role);
    }

    public async Task<IdentityResult> RemoveRoleAsync(string userId, string role)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user is null)
            return IdentityResult.Failed(new IdentityError
            {
                Code = "UserNotFound",
                Description = $"User with id '{userId}' was not found."
            });

        if (!await _userManager.IsInRoleAsync(user, role))
            return IdentityResult.Success;

        return await _userManager.RemoveFromRoleAsync(user, role);
    }

    public async Task<ErrorOr<string>> CreateUserWithRoleAsync(string email, string password, string role)
    {
        var user = new IdentityUser
        {
            UserName = email,
            Email = email,
            NormalizedEmail = email.ToUpperInvariant(),
            NormalizedUserName = email.ToUpperInvariant(),
            EmailConfirmed = true
        };

        var createResult = await _userManager.CreateAsync(user, password);
        if (!createResult.Succeeded)
        {
            return createResult.Errors
                .Select(e => Error.Failure(e.Code, e.Description))
                .ToList();
        }

        var roleResult = await _userManager.AddToRoleAsync(user, role);
        if (!roleResult.Succeeded)
        {
            await _userManager.DeleteAsync(user);
            return roleResult.Errors
                .Select(e => Error.Failure(e.Code, e.Description))
                .ToList();
        }

        return user.Id;
    }
}
