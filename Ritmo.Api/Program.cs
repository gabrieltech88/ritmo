using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Ritmo.Api.Infrastructure.Persistence;
using Ritmo.Api.Endpoints.ErrorHandling;
using Ritmo.Api.Application.Contracts.Services;
using Ritmo.Api.Infrastructure.Services;
using Ritmo.Api.Endpoints;
using Ritmo.Api.Application.Contracts;
using Ritmo.Api.Application.UseCases.Auth.Register;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<RitmoDbContext>(options => options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));
builder.Services.AddIdentity<User, IdentityRole<Guid>>(options =>
{
    options.User.RequireUniqueEmail = true;
})
.AddEntityFrameworkStores<RitmoDbContext>()
.AddDefaultTokenProviders();
builder.Services.AddAuthorization();

builder.Services.AddExceptionHandler<ValidationExceptionHandler>();
builder.Services.AddExceptionHandler<ApplicationExceptionHandler>();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();

builder.Services.AddScoped<IIdentityService, IdentityService>();

builder.Services.AddScoped<IHandler<RegisterUserRequest, Guid>, RegisterUserHandler>();

builder.Services.AddAutoMapper(cfg => { }, typeof(Program).Assembly);

builder.Services.AddProblemDetails();

var app = builder.Build();

app.UseExceptionHandler();

app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.MapAuthEndpoints();

app.Run();

