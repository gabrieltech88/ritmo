using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Ritmo.Api.Infrastructure.Persistence;

public class RitmoDbContext : IdentityDbContext<User, IdentityRole<Guid>, Guid>
{
    public RitmoDbContext(DbContextOptions<RitmoDbContext> options) : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<User>()
            .HasIndex(u => u.NormalizedEmail)
            .IsUnique();

    }
}