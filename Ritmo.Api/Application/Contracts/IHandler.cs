namespace Ritmo.Api.Application.Contracts;

public interface IHandler<TRequest, TResponse>
{
    Task<TResponse> Handle(TRequest request);
}