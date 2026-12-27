using FishClubAlginet.Application;
using FishClubAlginet.Application.Features.Competitions;
using FishClubAlginet.Infrastructure.Repositories;
using MediatR;

namespace FishClubAlginet.Tests.Handlers.Competitions;

public sealed class DraftRecalculationTests : IDisposable
{
    private readonly ServiceProvider services;
    private readonly AppDbContext db;
    private readonly IMediator mediator;
    private readonly Competition contest;
    private readonly CompetitionResult edited;

    public DraftRecalculationTests()
    {
        var database = Guid.NewGuid().ToString();
        services = new ServiceCollection().AddLogging().AddApplication()
            .AddDbContext<AppDbContext>(o => o.UseInMemoryDatabase(database))
            .AddScoped(typeof(IGenericRepository<,>), typeof(GenericRepository<,>))
            .AddScoped<IUnitOfWork, UnitOfWorkService>()
            .BuildServiceProvider();
        db = services.GetRequiredService<AppDbContext>();
        mediator = services.GetRequiredService<IMediator>();
        var league = League.Create("Liga", 2027, minPoints: 7);
        contest = Competition.Create(league.Id, 1, "Prueba", DateTime.Today,
            TimeSpan.FromHours(8), TimeSpan.FromHours(13), "Lago", null,
            Subspecialty.AguaDulce, Category.Seniors, 10, status: CompetitionStatus.Closed);
        db.AddRange(league, contest);
        for (int i = 1; i <= 5; i++)
        {
            var row = CompetitionResult.Register(i == 5 ? Guid.NewGuid() : contest.Id, i);
            row.RecordResult(true, i <= 3 ? 4000 - i * 1000 : 9000, null);
            row.IsDeleted = i == 4;
            db.Add(row);
        }
        db.SaveChanges();
        edited = db.CompetitionResults.Single(r => r.FishermanId == 3);
        db.ChangeTracker.Clear();
    }

    public void Dispose() => services.Dispose();

    private async Task Edit(int grams, bool attended = true)
    {
        var result = await mediator.Send(new UpdateCompetitionResultCommand(edited.Id, attended, grams, null));
        Assert.False(result.IsError);
        db.ChangeTracker.Clear();
    }

    [Fact]
    public async Task CorrectionPersistsAllRanksOnceAndLeavesOtherRowsUntouched()
    {
        await Edit(1000);
        Assert.All(db.CompetitionResults, r => Assert.Equal(0, r.Ranking));
        await mediator.Send(new MoveToResultsDraftCommand(contest.Id));
        await Edit(4000);
        await Edit(4000);
        var rows = db.CompetitionResults.OrderBy(r => r.FishermanId).ToList();
        Assert.Equal(new[] { 2, 3, 1, 0, 0 }, rows.Select(r => r.Ranking));
        Assert.Equal(new decimal[] { 26, 25, 27, 0, 0 }, rows.Select(r => r.Points));
        Assert.Equal(CompetitionStatus.ResultsDraft, db.Competitions.Single().Status);
        var displayed = await mediator.Send(new GetCompetitionResultsQuery(contest.Id));
        Assert.Equal(new[] { 3, 1, 2 }, displayed.Value.Select(r => r.FishermanId));
    }

    [Fact]
    public async Task TieThenAbsenceUsesTheCalculatedPositions()
    {
        await mediator.Send(new MoveToResultsDraftCommand(contest.Id));
        await Edit(3000);
        var tied = await mediator.Send(new GetCompetitionResultsQuery(contest.Id));
        Assert.Equal(new[] { 1, 1, 3 }, tied.Value.Select(r => r.Ranking));
        Assert.Equal(new decimal[] { 28, 28, 25 }, tied.Value.Select(r => r.Points));
        await Edit(0, false);
        var after = await mediator.Send(new GetCompetitionResultsQuery(contest.Id));
        Assert.Equal(new[] { 1, 2, 0 }, after.Value.Select(r => r.Ranking));
        Assert.Equal(new decimal[] { 27, 26, 0 }, after.Value.Select(r => r.Points));
    }

    [Fact]
    public async Task SaveFailureIsReported()
    {
        await mediator.Send(new MoveToResultsDraftCommand(contest.Id));
        db.ChangeTracker.Clear();
        var work = new Mock<IUnitOfWork>();
        work.Setup(x => x.SaveChangesAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync((ErrorOr<int>)Error.Conflict("Database.Concurrency"));
        var handler = ActivatorUtilities.CreateInstance<UpdateCompetitionResultCommandHandler>(services, work.Object);
        var result = await handler.Handle(new(edited.Id, true, 4000, null), default);
        Assert.True(result.IsError);
        work.Verify(x => x.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }
}
