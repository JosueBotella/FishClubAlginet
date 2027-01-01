using System.Threading.Channels;

namespace FishClubAlginet.API.Infrastructure;

public sealed class AccessQueue(IServiceScopeFactory factory, IConfiguration config,
    ILogger<AccessQueue> log) : BackgroundService
{
    private readonly Channel<string> requests = Channel.CreateBounded<string>(100);
    private readonly Uri? origin = GetOrigin(config);
    public bool Enabled => origin != null;

    private static Uri? GetOrigin(IConfiguration config)
    {
        if (!string.Equals(config["Email:Provider"]?.Trim(), "Brevo", StringComparison.OrdinalIgnoreCase))
            return null;
        if (!Uri.TryCreate(config["Email:PublicOrigin"], UriKind.Absolute, out var uri)
            || uri.Scheme != "https" || uri.UserInfo != "" || uri.PathAndQuery != "/" || uri.Fragment != "")
            throw new InvalidOperationException("Configura Email:PublicOrigin con el origen HTTPS del club.");
        return uri;
    }

    public void Enqueue(string email)
    {
        if (Enabled && !requests.Writer.TryWrite(email))
            log.LogWarning("Cola de solicitudes de acceso llena.");
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (origin == null) return;
        await foreach (var email in requests.Reader.ReadAllAsync(stoppingToken))
        {
            try
            {
                await using var scope = factory.CreateAsyncScope();
                await scope.ServiceProvider.GetRequiredService<MemberLinks>().Request(email, origin);
            }
            catch (Exception ex)
            {
                log.LogError("No se pudo procesar el acceso por correo ({Type}).", ex.GetType().Name);
            }
        }
    }
}
