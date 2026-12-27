using FishClubAlginet.Application.Features.Competitions;

namespace FishClubAlginet.Tests;

public class WeightValidationTests
{
    [Theory]
    [InlineData(CompetitionStatus.ResultsValidated, 1200, 800)]
    [InlineData(CompetitionStatus.Closed, 1200, 1500)]
    [InlineData(CompetitionStatus.Closed, -1, 0)]
    public async Task InvalidUpdateMustNotChangeTheScore(CompetitionStatus status, int grams, int biggest)
    {
        var competition = Competition.Create(Guid.NewGuid(), 1, "Prueba", DateTime.Today,
            TimeSpan.FromHours(8), TimeSpan.FromHours(13), "Lago", null,
            Subspecialty.AguaDulce, Category.Seniors, 10, status: status);
        var row = CompetitionResult.Register(competition.Id, 1);
        row.RecordResult(true, 1000, 600);
        row.SetCalculatedPoints(25, 1);
        var results = new Mock<IGenericRepository<CompetitionResult, Guid>>();
        var contests = new Mock<IGenericRepository<Competition, Guid>>();
        var work = new Mock<IUnitOfWork>();
        results.Setup(x => x.GetById(row.Id)).ReturnsAsync(row);
        contests.Setup(x => x.GetById(competition.Id)).ReturnsAsync(competition);
        var handler = new UpdateCompetitionResultCommandHandler(results.Object, contests.Object, work.Object,
            Mock.Of<IGenericRepository<League, Guid>>(), new FishClubAlginet.Application.Services.PointsCalculatorService());
        var response = await handler.Handle(new(row.Id, true, grams, biggest), default);
        Assert.True(response.IsError);
        Assert.Equal(25m, row.Points);
        Assert.Equal(1, row.Ranking);
        work.Verify(x => x.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Never);
    }
}
