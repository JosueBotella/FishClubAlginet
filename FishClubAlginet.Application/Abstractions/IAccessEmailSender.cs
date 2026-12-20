namespace FishClubAlginet.Application.Abstractions;

public interface IAccessEmailSender
{
    Task SendAsync(string recipient, Uri accessUrl, CancellationToken cancellationToken = default);
}
