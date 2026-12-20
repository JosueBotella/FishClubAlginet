using SkiaSharp;
namespace FishClubAlginet.Tests;

public class ProfilePhotoTests
{
    [Fact]
    public void InvalidDataCannotReplacePhoto()
    {
        Assert.Null(ProfilePhotoStore.Normalize([1, 2, 3]));
        using var bitmap = new SKBitmap(32, 32);
        Assert.Null(ProfilePhotoStore.Normalize(bitmap.Encode(SKEncodedImageFormat.Jpeg, 85).ToArray()));
    }

    [Fact]
    public void OnlyCompleteJpegThumbnailsAreAccepted()
    {
        using var bitmap = new SKBitmap(256, 256);
        var jpeg = bitmap.Encode(SKEncodedImageFormat.Jpeg, 85).ToArray();
        Assert.NotNull(ProfilePhotoStore.Normalize(jpeg));
        Assert.Null(ProfilePhotoStore.Normalize(jpeg[..100]));
        Assert.Null(ProfilePhotoStore.Normalize(bitmap.Encode(SKEncodedImageFormat.Png, 85).ToArray()));
    }

    [Fact]
    public async Task ReplacingAndDeletingDoesNotAffectOtherMembers()
    {
        var dir = Path.Combine(Path.GetTempPath(), Path.GetRandomFileName());
        var settings = new ConfigurationBuilder().AddInMemoryCollection(
            new Dictionary<string, string?> { ["Photos:Directory"] = dir }).Build();
        var store = new ProfilePhotoStore(settings);
        try
        {
            await store.SaveAsync("member:1", [1], default);
            await store.SaveAsync("member:2", [2], default);
            await store.SaveAsync("member:1", [3], default);
            Assert.Equal(new byte[] { 3 }, await new ProfilePhotoStore(settings).ReadAsync("member:1", default));
            store.Delete("member:1");
            Assert.Null(await store.ReadAsync("member:1", default));
            Assert.Equal(new byte[] { 2 }, await store.ReadAsync("member:2", default));
        }
        finally { if (Directory.Exists(dir)) Directory.Delete(dir, true); }
    }
}
