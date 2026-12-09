using Microsoft.AspNetCore.Diagnostics;
using Ritmo.Api.Application.Exceptions;

namespace Ritmo.Api.Endpoints.ErrorHandling;

public class ApplicationExceptionHandler(ILogger<ApplicationExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext httpContext, Exception exception, CancellationToken cancellationToken)
    {
        var (statusCode, title) = exception switch
        {
            NotFoundException => (StatusCodes.Status404NotFound, "Resource not found"),
            ConflictException => (StatusCodes.Status409Conflict, "Resource conflict"),

            _ => (0, string.Empty)
        };

        if (statusCode == 0)
            return false;

        logger.LogWarning(exception, "Application exception. TraceId: {TraceId}", httpContext.TraceIdentifier);

        await Results.Problem(
            statusCode: statusCode,
            title: title,
            detail: exception.Message,
            extensions: new Dictionary<string, object?>
            {
                ["traceId"] = httpContext.TraceIdentifier
            }
        ).ExecuteAsync(httpContext);

        return true;
    }
}