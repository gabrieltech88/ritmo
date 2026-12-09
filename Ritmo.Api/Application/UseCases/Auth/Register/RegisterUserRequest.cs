namespace Ritmo.Api.Application.UseCases.Auth.Register;

public record RegisterUserRequest(
    string Username, 
    string Email, 
    string Password, 
    string Name
);