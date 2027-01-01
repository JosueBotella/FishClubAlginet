using System.Net.Mail;

namespace FishClubAlginet.API.Infrastructure;

public static class AccessEmailRegistration
{
    public static void AddAccessEmail(this IServiceCollection services, IConfiguration config)
    {
        switch (config["Email:Provider"]?.Trim().ToLowerInvariant())
        {
            case null or "" or "disabled":
                services.AddSingleton<IAccessEmailSender, DisabledAccessEmailSender>();
                break;
            case "brevo":
                var section = config.GetSection("Email:Brevo");
                var key = section["ApiKey"];
                if (!Uri.TryCreate(section["Endpoint"], UriKind.Absolute, out var endpoint)
                    || endpoint.Scheme != Uri.UriSchemeHttps || endpoint.UserInfo.Length != 0
                    || string.IsNullOrWhiteSpace(key)
                    || !MailAddress.TryCreate(section["Sender"], out var sender)
                    || !int.TryParse(section["TemplateId"], out var templateId) || templateId < 1)
                    throw new InvalidOperationException("Configuración de Brevo incompleta o inválida.");

                services.AddSingleton(new BrevoSettings(endpoint, key, sender.Address, templateId));
                services.AddHttpClient<IAccessEmailSender, BrevoAccessEmailSender>()
                    .ConfigurePrimaryHttpMessageHandler(() => new HttpClientHandler { AllowAutoRedirect = false })
                    .RedactLoggedHeaders(_ => true);
                break;
            default:
                throw new InvalidOperationException("Proveedor de correo desconocido.");
        }
    }
}
