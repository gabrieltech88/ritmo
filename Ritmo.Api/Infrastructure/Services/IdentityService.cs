using Microsoft.AspNetCore.Identity;
using Ritmo.Api.Application.UseCases.Auth.Register;
using Ritmo.Api.Infrastructure.Persistence;
using Ritmo.Api.Application.Contracts.Services;
using Ritmo.Api.Application.Exceptions;

namespace Ritmo.Api.Infrastructure.Services;
public class IdentityService(UserManager<User> userManager) : IIdentityService
{
    private readonly UserManager<User> _userManager = userManager;

    public async Task<Guid> RegisterUserAsync(RegisterUserRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        var user = new User
        {
            UserName = request.Username,
            Email = request.Email,
            Name = request.Name
        };

        var result = await _userManager.CreateAsync(user, request.Password);

        HandleIdentityErrors(result);

        return user.Id;
    }

    private static void HandleIdentityErrors(IdentityResult result)
    {
        if (result.Succeeded)
            return;

        var errors = result.Errors.ToArray();

        if (errors.Any(e => e.Code is
            "DuplicateEmail" or "DuplicateUserName"))
        {
            throw new ConflictException(
                "Email or username is unavailable.");
        }

        if (errors.All(e => e.Code is
            "InvalidEmail" or
            "InvalidUserName" or
            "PasswordTooShort" or
            "PasswordRequiresDigit" or
            "PasswordRequiresUpper" or
            "PasswordRequiresLower" or
            "PasswordRequiresNonAlphanumeric" or
            "PasswordRequiresUniqueChars"))
        {
            throw new ValidationException(
                "The registration data does not meet the requirements.");
        }

        throw new InvalidOperationException(
            $"Identity operation failed: {string.Join(", ", errors.Select(e => e.Code))}");
    }
}