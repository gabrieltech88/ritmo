using Ritmo.Api.Application.Contracts;
using Ritmo.Api.Application.UseCases.Auth.Register;

namespace Ritmo.Api.Endpoints;

public static class AuthEndpoints
{
    public static void MapAuthEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/v1/auth");

        group.MapPost("register", async (RegisterUserRequest request, IHandler<RegisterUserRequest, Guid> handler) =>
        {
            Guid result = await handler.Handle(request);
            return Results.StatusCode(StatusCodes.Status201Created);
        });
    }
}