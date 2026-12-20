using System.Net;
using System.Text.Json;

namespace FishClubAlginet.Tests;

public class AccessEmailTests
{
    [Fact]
    public async Task DisabledCannotSend()
    {
        IAccessEmailSender sender = new DisabledAccessEmailSender();
        await Assert.ThrowsAsync<InvalidOperationException>(() =>
            sender.SendAsync("member@example.org", new Uri("https://example.org")));
    }

    [Theory]
    [InlineData(201)]
    [InlineData(429)]
    public async Task UsesConfiguredTransport(int status)
    {
        var handler = new Stub(status);
        using var client = new HttpClient(handler);
        IAccessEmailSender sender = new BrevoAccessEmailSender(client,
            new(new Uri("https://provider.test/send"), "dummy", "club@example.org", 42));
        Task Send() => sender.SendAsync("member@example.org", new Uri("https://club.test/login?t=x"));
        if (status == 201) await Send();
        else await Assert.ThrowsAsync<HttpRequestException>(Send);
        Assert.Equal(1, handler.Count);
    }

    private sealed class Stub(int status) : HttpMessageHandler
    {
        public int Count { get; private set; }
        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken token)
        {
            Count++;
            Assert.Equal(HttpMethod.Post, request.Method);
            Assert.Equal("https://provider.test/send", request.RequestUri!.AbsoluteUri);
            Assert.Equal("dummy", request.Headers.GetValues("api-key").Single());
            using var json = JsonDocument.Parse(await request.Content!.ReadAsStringAsync(token));
            var body = json.RootElement;
            Assert.Equal(42, body.GetProperty("templateId").GetInt32());
            Assert.Equal("club@example.org", body.GetProperty("sender").GetProperty("email").GetString());
            Assert.Equal("member@example.org", body.GetProperty("to")[0].GetProperty("email").GetString());
            Assert.Equal("https://club.test/login?t=x", body.GetProperty("params").GetProperty("ACCESS_URL").GetString());
            return new HttpResponseMessage((HttpStatusCode)status);
        }
    }
}
