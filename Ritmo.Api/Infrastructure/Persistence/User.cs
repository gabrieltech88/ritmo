using Microsoft.AspNetCore.Identity;

namespace Ritmo.Api.Infrastructure.Persistence;

public class User : IdentityUser<Guid>
{
    required public string Name { get; set; }
}