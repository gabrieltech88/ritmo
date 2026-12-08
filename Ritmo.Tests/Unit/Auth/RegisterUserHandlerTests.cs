using Moq;
using Ritmo.Api.Application.UseCases.Auth.Register;
using Ritmo.Api.Application.Contracts.Services;
using Ritmo.Api.Application.Exceptions;


public class RegisterUserHandlerTests
{
    [Fact]
    public async Task Handle_DeveRetornarGuid_QuandoUsuarioForRegistradoComSucesso()
    {
        //Arrange
        var mock = new Mock<IIdentityService>();

        var guid = Guid.NewGuid();

        var request = new RegisterUserRequest(
            Username: "username",
            Email: "test@example.com",
            Password: "Password123!",
            Name: "Test User"
        );

        mock.Setup(method => method.RegisterUserAsync(request)).ReturnsAsync(guid);

        var handler = new RegisterUserHandler(mock.Object);

        //Act

        var result = await handler.Handle(request);

        //Assert
        mock.Verify(method => method.RegisterUserAsync(request), Times.Once);
        mock.VerifyNoOtherCalls();
        Assert.Equal(guid, result);
    }

    [Fact]
    public async Task Handle_DeveLancarArgumentNullException_QuandoRequestForNulo()
    {
        //Arrange
        var mock = new Mock<IIdentityService>();
        RegisterUserRequest? request = null;

        var handler = new RegisterUserHandler(mock.Object);

        //Act + Assert

        await Assert.ThrowsAsync<ArgumentNullException>(() => handler.Handle(request!));
        mock.Verify(method => method.RegisterUserAsync(It.IsAny<RegisterUserRequest>()), Times.Never);
    }

    [Theory]
    [InlineData(null, "Password123!", "test@example.com", "username", "Name is required.")]
    [InlineData("Test User", null, "test@example.com", "username", "Password is required.")]
    [InlineData("Test User", "Password123!", null, "username", "Email is required.")]
    [InlineData("Test User", "Password123!", "test@example.com", null, "Username is required.")]
    [InlineData("", "Password123!", "test@example.com", "username", "Name is required.")]
    [InlineData("Test User", "", "test@example.com", "username", "Password is required.")]
    [InlineData("Test User", "Password123!", "", "username", "Email is required.")]
    [InlineData("Test User", "Password123!", "test@example.com", "", "Username is required.")]
    [InlineData(" ", "Password123!", "test@example.com", "username", "Name is required.")]
    [InlineData("Test User", " ", "test@example.com", "username", "Password is required.")]
    [InlineData("Test User", "Password123!", " ", "username", "Email is required.")]
    [InlineData("Test User", "Password123!", "test@example.com", " ", "Username is required.")]
    public async Task Handle_DeveLancarValidationException_QuandoUmCampoObrigatorioForInvalido(string? name, string? password, string? email, string? username, string expectedMessage)
    {
        //Arrange
        var mock = new Mock<IIdentityService>();
        var request = new RegisterUserRequest(
            Username: username!,
            Email: email!,
            Password: password!,
            Name: name!
        );

        var handler = new RegisterUserHandler(mock.Object);

        //Act + Assert
        var exception = await Assert.ThrowsAsync<ValidationException>(() => handler.Handle(request));
        Assert.Equal(expectedMessage, exception.Message);
        mock.Verify(method => method.RegisterUserAsync(It.IsAny<RegisterUserRequest>()), Times.Never);
    }

    [Fact]
    public Task Handle_DevePropagarConflictException_QuandoServicoRejeitarDuplicidade() =>
        AssertExceptionPropagatedAsync(new ConflictException("Email or username is unavailable."));

    [Fact]
    public Task Handle_DevePropagarValidationException_QuandoServicoRejeitarDados() =>
        AssertExceptionPropagatedAsync(new ValidationException("The registration data does not meet the requirements."));

    [Fact]
    public Task Handle_DevePropagarExcecaoInesperada_QuandoServicoFalhar() =>
        AssertExceptionPropagatedAsync(new InvalidOperationException("Identity service failed."));

    private static async Task AssertExceptionPropagatedAsync(Exception expectedException)
    {
        // Arrange
        var request = new RegisterUserRequest(
            Username: "username",
            Email: "test@example.com",
            Password: "Password123!",
            Name: "Test User");
        var mock = new Mock<IIdentityService>();
        mock.Setup(service => service.RegisterUserAsync(request)).ThrowsAsync(expectedException);
        var handler = new RegisterUserHandler(mock.Object);

        // Act
        var exception = await Assert.ThrowsAsync(expectedException.GetType(), () => handler.Handle(request));

        // Assert
        Assert.Same(expectedException, exception);
    }
}
