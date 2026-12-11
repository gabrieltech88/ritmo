namespace Ritmo.Api.Application.UseCases.Auth.Register;

public record RegisterUserRequest( 
    string Email, 
    string Password, 
    string Name
);