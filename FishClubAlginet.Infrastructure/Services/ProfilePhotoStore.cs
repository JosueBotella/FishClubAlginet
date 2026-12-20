using SkiaSharp;

namespace FishClubAlginet.Infrastructure.Services;

public sealed class ProfilePhotoStore(IConfiguration configuration)
{
    private readonly string directory = configuration["Photos:Directory"]
        ?? Path.Combine(AppContext.BaseDirectory, "private-photos");

    public static byte[]? Normalize(byte[] input)
    {
        if (input.Length is < 4 or > 262144) return null;
        using var stream = new SKMemoryStream(input);
        using var codec = SKCodec.Create(stream);
        if (codec is null || codec.EncodedFormat != SKEncodedImageFormat.Jpeg ||
            codec.Info.Width != 256 || codec.Info.Height != 256) return null;
        using var image = new SKBitmap(256, 256);
        if (codec.GetPixels(image.Info, image.GetPixels()) != SKCodecResult.Success) return null;
        using var data = image.Encode(SKEncodedImageFormat.Jpeg, 90);
        return data.ToArray();
    }

    private string FileName(string key) => Path.Combine(directory,
        Convert.ToHexString(System.Security.Cryptography.SHA256.HashData(System.Text.Encoding.UTF8.GetBytes(key))) + ".jpg");

    public async Task<byte[]?> ReadAsync(string key, CancellationToken token)
    {
        try { return await File.ReadAllBytesAsync(FileName(key), token); }
        catch (FileNotFoundException) { return null; }
        catch (DirectoryNotFoundException) { return null; }
    }

    public async Task SaveAsync(string key, byte[] photo, CancellationToken token)
    {
        Directory.CreateDirectory(directory);
        var temporary = Path.Combine(directory, Path.GetRandomFileName());
        try
        {
            await File.WriteAllBytesAsync(temporary, photo, token);
            File.Move(temporary, FileName(key), true);
        }
        finally { File.Delete(temporary); }
    }

    public void Delete(string key)
    {
        if (Directory.Exists(directory)) File.Delete(FileName(key));
    }
}
