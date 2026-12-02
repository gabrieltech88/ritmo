using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Ritmo.Api.Infrastructure.Persistence;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<RitmoDbContext>(options => options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));
builder.Services.AddIdentity<User, IdentityRole<Guid>>().AddEntityFrameworkStores<RitmoDbContext>().AddDefaultTokenProviders();

var app = builder.Build();



app.UseHttpsRedirection();

app.Run();

