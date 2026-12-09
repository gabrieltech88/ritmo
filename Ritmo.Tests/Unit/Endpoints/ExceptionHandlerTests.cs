using System.Runtime.ExceptionServices;
using System.Text.Json;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
using Ritmo.Api.Application.Exceptions;
using Ritmo.Api.Endpoints.ErrorHandling;

namespace Ritmo.Tests.Unit.Endpoints;

public class ExceptionHandlerTests
{
    [Fact]
    public async Task TryHandleAsync_DeveResponder400_QuandoExcecaoForDeValidacao()
    {
        var handler = new ValidationExceptionHandler(NullLogger<ValidationExceptionHandler>.Instance);
        var exception = new ValidationException("Name is required.");

        await AssertProblemDetailsAsync(handler, exception,
            expectedStatus: StatusCodes.Status400BadRequest,
            expectedTitle: "Validation error",
            expectedDetail: exception.Message);
    }

    [Fact]
    public async Task TryHandleAsync_DeveRetornarFalse_QuandoHandlerDeValidacaoReceberConflito()
    {
        var handler = new ValidationExceptionHandler(NullLogger<ValidationExceptionHandler>.Instance);

        await AssertUnhandledAsync(handler, new ConflictException("Email or username is unavailable."));
    }

    [Theory]
    [InlineData(typeof(NotFoundException), StatusCodes.Status404NotFound, "Resource not found")]
    [InlineData(typeof(ConflictException), StatusCodes.Status409Conflict, "Resource conflict")]
    public async Task TryHandleAsync_DeveResponderStatusCorrespondente_QuandoExcecaoForDaAplicacao(
        Type exceptionType, int expectedStatus, string expectedTitle)
    {
        var handler = new ApplicationExceptionHandler(NullLogger<ApplicationExceptionHandler>.Instance);
        const string detail = "The requested operation could not be completed.";
        var exception = Assert.IsAssignableFrom<Exception>(Activator.CreateInstance(exceptionType, detail));

        await AssertProblemDetailsAsync(handler, exception, expectedStatus, expectedTitle, expectedDetail: detail);
    }

    [Fact]
    public async Task TryHandleAsync_DeveRetornarFalse_QuandoHandlerDaAplicacaoReceberValidacao()
    {
        var handler = new ApplicationExceptionHandler(NullLogger<ApplicationExceptionHandler>.Instance);

        await AssertUnhandledAsync(handler, new ValidationException("Name is required."));
    }

    [Fact]
    public async Task TryHandleAsync_DeveResponder500SemDadosInternos_QuandoExcecaoForInesperada()
    {
        // Arrange
        const string internalHost = "db.internal";
        const string sensitiveValue = "synthetic-secret";
        var exception = ExceptionDispatchInfo.SetCurrentStackTrace(
            new InvalidOperationException(
                $"Database connection failed for host {internalHost}",
                new Exception($"Password={sensitiveValue}")));
        var handler = new GlobalExceptionHandler(NullLogger<GlobalExceptionHandler>.Instance);

        // Act
        var json = await AssertProblemDetailsAsync(handler, exception,
            expectedStatus: StatusCodes.Status500InternalServerError,
            expectedTitle: "Internal server error",
            expectedDetail: "An unexpected error occurred.");

        // Assert
        Assert.DoesNotContain(internalHost, json);
        Assert.DoesNotContain(sensitiveValue, json);
        Assert.DoesNotContain(nameof(InvalidOperationException), json);
        Assert.DoesNotContain(nameof(TryHandleAsync_DeveResponder500SemDadosInternos_QuandoExcecaoForInesperada), json);
    }

    private static async Task<string> AssertProblemDetailsAsync(
        IExceptionHandler handler, Exception exception, int expectedStatus, string expectedTitle, string expectedDetail)
    {
        using var services = new ServiceCollection().AddLogging().AddProblemDetails().BuildServiceProvider();
        using var body = new MemoryStream();
        var context = new DefaultHttpContext
        {
            RequestServices = services,
            TraceIdentifier = "register-trace-id"
        };
        context.Response.Body = body;

        var handled = await handler.TryHandleAsync(context, exception, CancellationToken.None);

        Assert.True(handled);
        Assert.Equal(expectedStatus, context.Response.StatusCode);
        Assert.Equal("application/problem+json", context.Response.ContentType?.Split(';')[0]);

        body.Position = 0;
        using var document = await JsonDocument.ParseAsync(body);
        var problem = document.RootElement;
        Assert.True(Uri.TryCreate(problem.GetProperty("type").GetString(), UriKind.Absolute, out _));
        Assert.Equal(expectedStatus, problem.GetProperty("status").GetInt32());
        Assert.Equal(expectedTitle, problem.GetProperty("title").GetString());
        Assert.Equal(expectedDetail, problem.GetProperty("detail").GetString());
        Assert.Equal(context.TraceIdentifier, problem.GetProperty("traceId").GetString());

        return problem.GetRawText();
    }

    private static async Task AssertUnhandledAsync(IExceptionHandler handler, Exception exception)
    {
        using var services = new ServiceCollection().AddLogging().AddProblemDetails().BuildServiceProvider();
        using var body = new MemoryStream();
        var context = new DefaultHttpContext { RequestServices = services };
        context.Response.Body = body;

        var handled = await handler.TryHandleAsync(context, exception, CancellationToken.None);

        Assert.False(handled);
        Assert.Equal(StatusCodes.Status200OK, context.Response.StatusCode);
        Assert.Null(context.Response.ContentType);
        Assert.Equal(0, body.Length);
    }
}
