using FishClubAlginet.Core.Domain.Services;

namespace FishClubAlginet.Application.Features.Competitions;

internal static class DraftScoring
{
    public static async Task RecalculateAsync(
        Competition competition,
        IGenericRepository<CompetitionResult, Guid> results,
        IGenericRepository<League, Guid> leagues,
        IPointsCalculator calculator)
    {
        var league = await leagues.GetById(competition.LeagueId);
        // The shared context returns the edited entity with its unsaved weight.
        var entries = results.GetAll()
            .Where(r => r.CompetitionId == competition.Id && !r.IsDeleted)
            .OrderBy(r => r.RegistrationDate).ThenBy(r => r.Id)
            .ToList();
        calculator.CalculateAndAssign(entries, league?.MinPoints ?? 5);
        // Include the contest's row version in the same save as all results.
        competition.LastUpdateUtc = DateTime.UtcNow;
    }
}
