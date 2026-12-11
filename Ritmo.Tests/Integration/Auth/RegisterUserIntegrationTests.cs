using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Ritmo.Api.Application.Contracts.Services;
using Ritmo.Api.Application.Exceptions;
using Ritmo.Api.Application.UseCases.Auth.Register;
using Ritmo.Api.Infrastructure.Persistence;

namespace Ritmo.Tests.Integration.Auth;

[Trait("Category", "Integration")]
public class RegisterUserIntegrationTests(PostgreSqlFixture fixture)
    : IClassFixture<PostgreSqlFixture>, IAsyncLifetime
{
    private static readonly RegisterUserRequest Request = new(
        Email: "RitmoUser@example.com",
        Password: "Password123!",
        Name: "Test User");

    public async Task InitializeAsync()
    {
        // O xUnit executa os casos desta classe em sequência
        // e compartilha o banco da fixture.
        await using var scope = fixture.CreateScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<RitmoDbContext>();

        await dbContext.Users.ExecuteDeleteAsync();
    }

    public Task DisposeAsync() => Task.CompletedTask;

    [Fact]
    public async Task RegisterUserAsync_DevePersistirUsuarioNormalizadoComHashValido_QuandoDadosForemValidos()
    {
        // Arrange
        await using var registrationScope = fixture.CreateScope();

        var service = registrationScope.ServiceProvider
            .GetRequiredService<IIdentityService>();

        // Act
        var id = await service.RegisterUserAsync(Request);

        // Assert
        await using var verificationScope = fixture.CreateScope();

        var dbContext = verificationScope.ServiceProvider
            .GetRequiredService<RitmoDbContext>();

        var user = await dbContext.Users
            .AsNoTracking()
            .SingleAsync();

        Assert.NotEqual(Guid.Empty, id);
        Assert.Equal(id, user.Id);
        Assert.Equal(Request.Email, user.UserName);
        Assert.Equal(Request.Email, user.Email);
        Assert.Equal(Request.Name, user.Name);

        Assert.Equal(
            "RITMOUSER@EXAMPLE.COM",
            user.NormalizedUserName);

        Assert.Equal(
            "RITMOUSER@EXAMPLE.COM",
            user.NormalizedEmail);

        Assert.False(string.IsNullOrWhiteSpace(user.PasswordHash));
        Assert.NotEqual(Request.Password, user.PasswordHash);

        var userManager = verificationScope.ServiceProvider
            .GetRequiredService<UserManager<User>>();

        Assert.True(
            await userManager.CheckPasswordAsync(
                user, Request.Password));

        Assert.False(
            await userManager.CheckPasswordAsync(
                user, "DifferentPassword123!"));
    }

    [Theory]
    [InlineData("RitmoUser@example.com")]
    [InlineData("ritmouser@EXAMPLE.COM")]
    public async Task RegisterUserAsync_DeveRejeitarCadastroSemPersistir_QuandoEmailJaExistir(
        string email)
    {
        // Arrange
        Guid existingId;

        await using (var initialScope = fixture.CreateScope())
        {
            var service = initialScope.ServiceProvider
                .GetRequiredService<IIdentityService>();

            existingId = await service.RegisterUserAsync(Request);
        }

        var duplicate = Request with
        {
            Email = email
        };

        await using var registrationScope = fixture.CreateScope();

        var registrationService = registrationScope.ServiceProvider
            .GetRequiredService<IIdentityService>();

        // Act
        await Assert.ThrowsAsync<ConflictException>(
            () => registrationService.RegisterUserAsync(duplicate));

        // Assert
        await using var verificationScope = fixture.CreateScope();

        var dbContext = verificationScope.ServiceProvider
            .GetRequiredService<RitmoDbContext>();

        var existingUser = await dbContext.Users
            .AsNoTracking()
            .SingleAsync();

        Assert.Equal(existingId, existingUser.Id);
        Assert.Equal(Request.Email, existingUser.UserName);
        Assert.Equal(Request.Email, existingUser.Email);
    }

    [Fact]
    public async Task RegisterUserAsync_DeveRejeitarCadastroSemPersistir_QuandoSenhaForInvalida()
    {
        // Arrange
        await using var registrationScope = fixture.CreateScope();

        var service = registrationScope.ServiceProvider
            .GetRequiredService<IIdentityService>();

        var request = Request with
        {
            Password = "weak"
        };

        // Act
        await Assert.ThrowsAsync<ValidationException>(
            () => service.RegisterUserAsync(request));

        // Assert
        await using var verificationScope = fixture.CreateScope();

        var dbContext = verificationScope.ServiceProvider
            .GetRequiredService<RitmoDbContext>();

        Assert.False(await dbContext.Users.AnyAsync());
    }
}