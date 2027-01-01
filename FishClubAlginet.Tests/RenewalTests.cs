namespace FishClubAlginet.Tests;

public class RenewalTests
{
    [Theory]
    [InlineData("Regional", 0, true)]
    [InlineData("Federation", 25.55, true)]
    [InlineData("Regional", 1.999, false)]
    [InlineData("Regional", -1, false)]
    [InlineData("Unknown", 1, false)]
    public void ValidateRenewal(string type, decimal amount, bool expected) =>
        Assert.Equal(expected, Renewal.Valid(type, 2026, amount, null));

    [Fact]
    public void RejectTruncatedReceipt()
    {
        Assert.Null(Renewal.ReceiptType("%PDF-"u8.ToArray()));
        Assert.Null(Renewal.ReceiptType([255,216,255]));
    }
}
