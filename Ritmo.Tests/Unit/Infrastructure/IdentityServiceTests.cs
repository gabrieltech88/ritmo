using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Moq;
using Ritmo.Api.Application.Exceptions;
using Ritmo.Api.Application.UseCases.Auth.Register;
using Ritmo.Api.Infrastructure.Persistence;
using Ritmo.Api.Infrastructure.Services;

namespace Ritmo.Tests.Unit.Infrastructure;

public class IdentityServiceTests
{
    private static readonly RegisterUserRequest Request = new(
        Email: "user@example.com",
        Password: "Password123!",
        Name: "Test User");

    private readonly Mock<UserManager<User>> _userManager = new(
        Mock.Of<IUserStore<User>>(),
        Options.Create(new IdentityOptions()),
        new PasswordHasher<User>(),
        Array.Empty<IUserValidator<User>>(),
        Array.Empty<IPasswordValidator<User>>(),
        new UpperInvariantLookupNormalizer(),
        new IdentityErrorDescriber(),
        Mock.Of<IServiceProvider>(),
        NullLogger<UserManager<User>>.Instance);

    [Fact]
    public async Task RegisterUserAsync_DeveMapearUsuarioEDevolverId_QuandoCadastroTiverSucesso()
    {
        // Arrange
        var expectedId = Guid.NewGuid();
        User? createdUser = null;

        _userManager
            .Setup(manager => manager.CreateAsync(
                It.IsAny<User>(), Request.Password))
            .Callback<User, string>((user, _) =>
            {
                user.Id = expectedId;
                createdUser = user;
            })
            .ReturnsAsync(IdentityResult.Success);

        var service = new IdentityService(_userManager.Object);

        // Act
        var id = await service.RegisterUserAsync(Request);

        // Assert
        Assert.Equal(expectedId, id);
        Assert.NotNull(createdUser);
        Assert.Equal(Request.Email, createdUser.UserName);
        Assert.Equal(Request.Email, createdUser.Email);
        Assert.Equal(Request.Name, createdUser.Name);

        _userManager.Verify(
            manager => manager.CreateAsync(
                createdUser, Request.Password),
            Times.Once);
    }

    [Fact]
    public async Task RegisterUserAsync_DeveLancarArgumentNullException_QuandoRequestForNulo()
    {
        // Arrange
        var service = new IdentityService(_userManager.Object);

        // Act
        await Assert.ThrowsAsync<ArgumentNullException>(
            "request",
            () => service.RegisterUserAsync(null!));

        // Assert
        _userManager.Verify(
            manager => manager.CreateAsync(
                It.IsAny<User>(),
                It.IsAny<string>()),
            Times.Never);
    }

    [Theory]
    [InlineData(nameof(IdentityErrorDescriber.DuplicateEmail))]
    [InlineData(nameof(IdentityErrorDescriber.DuplicateUserName))]
    public async Task RegisterUserAsync_DeveLancarConflictException_QuandoIdentityIndicarDuplicidade(
        string errorCode)
    {
        // Arrange
        var service = SetupIdentityFailure(
            new IdentityError { Code = errorCode });

        // Act
        var exception = await Assert.ThrowsAsync<ConflictException>(
            () => service.RegisterUserAsync(Request));

        // Assert
        Assert.Equal(
            "Email or username is unavailable.",
            exception.Message);
    }

    [Theory]
    [InlineData(nameof(IdentityErrorDescriber.InvalidEmail))]
    [InlineData(nameof(IdentityErrorDescriber.InvalidUserName))]
    [InlineData(nameof(IdentityErrorDescriber.PasswordTooShort))]
    [InlineData(nameof(IdentityErrorDescriber.PasswordRequiresDigit))]
    [InlineData(nameof(IdentityErrorDescriber.PasswordRequiresUpper))]
    [InlineData(nameof(IdentityErrorDescriber.PasswordRequiresLower))]
    [InlineData(nameof(IdentityErrorDescriber.PasswordRequiresNonAlphanumeric))]
    [InlineData(nameof(IdentityErrorDescriber.PasswordRequiresUniqueChars))]
    public async Task RegisterUserAsync_DeveLancarValidationException_QuandoIdentityIndicarDadosInvalidos(
        string errorCode)
    {
        // Arrange
        var service = SetupIdentityFailure(
            new IdentityError { Code = errorCode });

        // Act
        var exception = await Assert.ThrowsAsync<ValidationException>(
            () => service.RegisterUserAsync(Request));

        // Assert
        Assert.Equal(
            "The registration data does not meet the requirements.",
            exception.Message);
    }

    [Fact]
    public async Task RegisterUserAsync_DeveLancarInvalidOperationException_QuandoIdentityRetornarErroDesconhecido()
    {
        // Arrange
        var errors = new IdentityErrorDescriber();
        var unknownError = errors.DefaultError();

        var service = SetupIdentityFailure(
            errors.InvalidEmail(Request.Email),
            unknownError);

        // Act
        var exception = await Assert.ThrowsAsync<InvalidOperationException>(
            () => service.RegisterUserAsync(Request));

        // Assert
        Assert.Contains(unknownError.Code, exception.Message);
    }

    [Fact]
    public async Task RegisterUserAsync_DevePropagarExcecaoInesperada_QuandoUserManagerFalhar()
    {
        // Arrange
        var expectedException = new TimeoutException(
            "User store timed out.");

        _userManager
            .Setup(manager => manager.CreateAsync(
                It.IsAny<User>(), Request.Password))
            .ThrowsAsync(expectedException);

        var service = new IdentityService(_userManager.Object);

        // Act
        var exception = await Assert.ThrowsAsync<TimeoutException>(
            () => service.RegisterUserAsync(Request));

        // Assert
        Assert.Same(expectedException, exception);
    }

    private IdentityService SetupIdentityFailure(
        params IdentityError[] errors)
    {
        _userManager
            .Setup(manager => manager.CreateAsync(
                It.IsAny<User>(), Request.Password))
            .ReturnsAsync(IdentityResult.Failed(errors));

        return new IdentityService(_userManager.Object);
    }
}