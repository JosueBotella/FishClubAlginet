using System.Net.Http.Json;
using FishClubAlginet.Application.Abstractions;

namespace FishClubAlginet.Infrastructure.Services;

public sealed class DisabledAccessEmailSender : IAccessEmailSender
{
    public Task SendAsync(string recipient, Uri accessUrl, CancellationToken cancellationToken = default)
        => Task.FromException(new InvalidOperationException("Envío de correo desactivado."));
}

public sealed class BrevoSettings(Uri endpoint, string key, string sender, int templateId)
{
    public Uri Endpoint { get; } = endpoint;
    public string Key { get; } = key;
    public string Sender { get; } = sender;
    public int TemplateId { get; } = templateId;
}

public sealed class BrevoAccessEmailSender(HttpClient client, BrevoSettings settings) : IAccessEmailSender
{
    public async Task SendAsync(string recipient, Uri accessUrl, CancellationToken cancellationToken = default)
    {
        if (!accessUrl.IsAbsoluteUri || accessUrl.Scheme != Uri.UriSchemeHttps)
            throw new ArgumentException("Se requiere un enlace HTTPS.", nameof(accessUrl));

        using var request = new HttpRequestMessage(HttpMethod.Post, settings.Endpoint);
        request.Headers.Add("api-key", settings.Key);
        request.Content = JsonContent.Create(new
        {
            sender = new { email = settings.Sender },
            to = new[] { new { email = recipient } },
            templateId = settings.TemplateId,
            @params = new Dictionary<string, string> { ["ACCESS_URL"] = accessUrl.AbsoluteUri }
        });
        using var response = await client.SendAsync(request, cancellationToken);
        response.EnsureSuccessStatusCode();
    }
}
