using Ritmo.Api.Infrastructure.Services;
using Ritmo.Api.Application.Contracts.Services;
using Ritmo.Api.Application.Contracts;
using Ritmo.Api.Application.Exceptions;

namespace Ritmo.Api.Application.UseCases.Auth.Register;

public class RegisterUserHandler(IIdentityService identityService) : IHandler<RegisterUserRequest, Guid>
{
    private readonly IIdentityService _identityService = identityService;

    public async Task<Guid> Handle(RegisterUserRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);

        if (string.IsNullOrWhiteSpace(request.Name))
            throw new ValidationException("Name is required.");

        if (string.IsNullOrWhiteSpace(request.Username))
            throw new ValidationException("Username is required.");

        if (string.IsNullOrWhiteSpace(request.Email))
            throw new ValidationException("Email is required.");

        if (string.IsNullOrWhiteSpace(request.Password))
            throw new ValidationException("Password is required.");

        return await _identityService.RegisterUserAsync(request);
    }
}