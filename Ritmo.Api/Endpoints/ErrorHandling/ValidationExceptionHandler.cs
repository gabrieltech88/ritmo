using Microsoft.AspNetCore.Diagnostics;
using Ritmo.Api.Application.Exceptions;

namespace Ritmo.Api.Endpoints.ErrorHandling;

public class ValidationExceptionHandler(ILogger<ValidationExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext httpContext, Exception exception, CancellationToken cancellationToken)
    {
        if (exception is not ValidationException)
            return false;

        logger.LogWarning(exception, "Validation failed. TraceId: {TraceId}", httpContext.TraceIdentifier);

        await Results.Problem(
            statusCode: StatusCodes.Status400BadRequest,
            title: "Validation error",
            detail: exception.Message,
            extensions: new Dictionary<string, object?>
            {
                ["traceId"] = httpContext.TraceIdentifier
            }
        ).ExecuteAsync(httpContext);

        return true;
    }
}