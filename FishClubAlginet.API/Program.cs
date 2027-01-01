using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;
using FishClubAlginet.API.Infrastructure;
using System.IdentityModel.Tokens.Jwt;
using FishClubAlginet.Application;

WebApplicationBuilder builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString(ApplicationConstants.Database.ConnectionName)
    ?? throw new InvalidOperationException(ApplicationConstants.Database.MigrationErrorMessage);
var configuration = builder.Configuration;
builder.Services.AddAccessEmail(configuration);
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    var limit = configuration.GetValue("Email:RequestsPerMinute", 30);
    options.AddPolicy("email", context => RateLimitPartition.GetFixedWindowLimiter(
        context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions
        {
            PermitLimit = limit,
            Window = TimeSpan.FromMinutes(1)
        }));
});
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<MemberLinks>();
builder.Services.AddSingleton<AccessQueue>();
builder.Services.AddHostedService(sp => sp.GetRequiredService<AccessQueue>());

// El interceptor se registra como Singleton para permitir inyección de dependencias futura
// (loggers, clocks, etc.) sin cambiar la firma del constructor de AppDbContext.
builder.Services.AddSingleton<ConvertDomainEventsToOutboxMessagesInterceptor>();
builder.Services.AddSingleton<IDomainEventTypeResolver, DomainEventTypeResolver>();

builder.Services.AddDbContext<AppDbContext>((sp, options) =>
{
    options.UseNpgsql(connectionString);
    options.AddInterceptors(sp.GetRequiredService<ConvertDomainEventsToOutboxMessagesInterceptor>());
});
builder.Services.AddScoped(typeof(IGenericRepository<,>), typeof(GenericRepository<,>));
builder.Services.AddScoped<IUnitOfWork, UnitOfWorkService>();
builder.Services.AddSingleton<ProfilePhotoStore>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IUserManagementService, UserManagementService>();
builder.Services.AddScoped<ITokenSessionValidator, TokenSessionValidator>();

// Application layer: MediatR + ValidationPipelineBehavior + FluentValidation validators
builder.Services.AddApplication();
builder.Services.AddIdentityCore<IdentityUser>(options => {
    options.Password.RequireDigit = false;
    options.Password.RequiredLength = 6;
    options.Password.RequireNonAlphanumeric = false;
    options.Password.RequireUppercase = false;
    options.Password.RequireLowercase = false;
})
.AddRoles<IdentityRole>()
.AddEntityFrameworkStores<AppDbContext>()
.AddDefaultTokenProviders();

var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var secretKey = jwtSettings.GetValue<string>("SecretKey");

builder.Services.AddHostedService<ProcessOutboxMessagesJob>();



builder.Services.AddAuthentication(options => {
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    // Desactiva el mapeo automático de claims entrantes que convierte nombres
    // cortos del JWT ("role", "sub", "email") a sus versiones legacy con
    // namespace (ClaimTypes.Role, etc.). Sin esto, RoleClaimType="role" no
    // casa con los claims y [Authorize(Roles="Admin")] devuelve 403 aunque
    // el JWT lleve role: ["Admin","Fisherman"].
    options.MapInboundClaims = false;

    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtSettings.GetValue<string>("Issuer"),
        ValidAudience = jwtSettings.GetValue<string>("Audience"),
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey!)),
        RoleClaimType = "role",
        NameClaimType = JwtRegisteredClaimNames.Email
    };

    options.Events = new JwtBearerEvents
    {
        OnTokenValidated = async context =>
        {
            var sessionValidator = context.HttpContext.RequestServices
                .GetRequiredService<ITokenSessionValidator>();

            if (!await sessionValidator.IsSessionValidAsync(context.Principal))
            {
                context.Fail("Token session is no longer valid.");
            }
        }
    };
});


builder.Services.AddCors(options =>
{
    options.AddPolicy(name: ApplicationConstants.ConfigurationProgram.AddCors_MyAllowSpecificOrigins,
        policy =>
        {
            policy.WithOrigins(ApplicationConstants.ConfigurationProgram.AddCors_WithOrigins) 
                  .AllowAnyHeader()
                  .AllowAnyMethod()
                  .AllowCredentials(); 
        });
});
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails(); 
builder.Services.AddControllers()
    .AddJsonOptions(options =>
        options.JsonSerializerOptions.Converters.Add(
            new System.Text.Json.Serialization.JsonStringEnumConverter()));
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddOpenApi();
builder.Services.AddHealthChecks();


WebApplication app = builder.Build();
app.UseExceptionHandler();
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        await DbInitializer.InitializeDatabaseAsync(services,
            app.Environment.IsDevelopment() && configuration.GetValue<bool>("Database:SeedDemo"));
    }
    catch (Exception ex)
    {
        var logger = services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, ApplicationConstants.Database.MigrationErrorMessage);
        throw;
    }
}


if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
    app.MapGet("/", () => Results.Redirect("/scalar"));
}

app.UseCors(ApplicationConstants.ConfigurationProgram.AddCors_MyAllowSpecificOrigins);

// HTTPS redirection sólo cuando no estamos dentro de un contenedor:
// en Docker la API expone HTTP plano (8080) y el TLS lo gestiona el proxy/host externo.
var runningInContainer = string.Equals(
    Environment.GetEnvironmentVariable("DOTNET_RUNNING_IN_CONTAINER"),
    "true",
    StringComparison.OrdinalIgnoreCase);

if (!runningInContainer)
{
    app.UseHttpsRedirection();
}

app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapHealthChecks("/health");
await app.RunAsync();
