using Ritmo.Api.Application.UseCases.Auth.Register;

namespace Ritmo.Api.Application.Contracts.Services;

public interface IIdentityService
{
    Task<Guid> RegisterUserAsync(RegisterUserRequest request);
}