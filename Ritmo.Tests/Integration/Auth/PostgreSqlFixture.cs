using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Ritmo.Api.Application.Contracts.Services;
using Ritmo.Api.Infrastructure.Persistence;
using Ritmo.Api.Infrastructure.Services;
using Testcontainers.PostgreSql;

namespace Ritmo.Tests.Integration.Auth;

public sealed class PostgreSqlFixture : IAsyncLifetime
{
    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder("postgres:17-alpine")
        .WithDatabase("ritmo_tests")
        .Build();

    private readonly ServiceProvider _services;

    public PostgreSqlFixture()
    {
        var services = new ServiceCollection();
        services.AddLogging();
        services.AddDbContext<RitmoDbContext>(options => options.UseNpgsql(_container.GetConnectionString()));
        services.AddIdentity<User, IdentityRole<Guid>>(options => options.User.RequireUniqueEmail = true)
            .AddEntityFrameworkStores<RitmoDbContext>();
        services.AddScoped<IIdentityService, IdentityService>();

        _services = services.BuildServiceProvider(validateScopes: true);
    }

    public AsyncServiceScope CreateScope() => _services.CreateAsyncScope();

    public async Task InitializeAsync()
    {
        await _container.StartAsync();

        await using var scope = CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<RitmoDbContext>();
        await dbContext.Database.EnsureCreatedAsync();
    }

    public async Task DisposeAsync()
    {
        try
        {
            await _services.DisposeAsync();
        }
        finally
        {
            await _container.DisposeAsync();
        }
    }
}
