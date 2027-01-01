using SkiaSharp;

namespace FishClubAlginet.Infrastructure.Services;

public sealed class Renewal
{
    public int FishermanId { get; set; }
    public required string Type { get; set; }
    public int Year { get; set; }
    public DateOnly Date { get; set; }
    public decimal Amount { get; set; }
    public string? Notes { get; set; }
    public byte[]? Receipt { get; set; }
    public string? MediaType { get; set; }

    public static bool Valid(string type, int year, decimal amount, string? notes) =>
        type is "Regional" or "Federation" && year is >= 1900 and <= 9999
        && amount is >= 0 and <= 999999.99m && decimal.Round(amount, 2) == amount
        && notes?.Length is null or <= 2000;

    public static string? ReceiptType(byte[] bytes)
    {
        if (bytes.Length is 0 or > 5242880) return null;
        if (bytes.AsSpan().StartsWith("%PDF-"u8))
            return Encoding.ASCII.GetString(bytes, Math.Max(0, bytes.Length - 1024),
                Math.Min(bytes.Length, 1024)).TrimEnd().EndsWith("%%EOF", StringComparison.Ordinal)
                ? "application/pdf" : null;
        using var data = SKData.CreateCopy(bytes);
        using var codec = SKCodec.Create(data);
        if (codec == null || codec.EncodedFormat is not (SKEncodedImageFormat.Jpeg or SKEncodedImageFormat.Png)
            || (long)codec.Info.Width * codec.Info.Height > 16000000) return null;
        using var bitmap = new SKBitmap(codec.Info);
        if (codec.GetPixels(bitmap.Info, bitmap.GetPixels()) != SKCodecResult.Success) return null;
        return codec.EncodedFormat == SKEncodedImageFormat.Png ? "image/png" : "image/jpeg";
    }
}
