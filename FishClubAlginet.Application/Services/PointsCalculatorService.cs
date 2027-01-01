using FishClubAlginet.Core.Domain.Entities;
using FishClubAlginet.Core.Domain.Services;

namespace FishClubAlginet.Application.Services;

/// <summary>
/// Calculates competition points and rankings.
///
/// Tied attendees share their group's best position and its full bonus.
/// At ranks 1–20 each tied attendee also receives one extra point.
/// </summary>
public sealed class PointsCalculatorService : IPointsCalculator
{
    private const int FirstPlaceBonus = 20;
    private const int MaxRankedPositions = 20;

    public void CalculateAndAssign(IReadOnlyList<CompetitionResult> results, int minPoints)
    {
        var attendees = results
            .Where(r => r.DidAttend)
            .OrderByDescending(r => r.WeightInGrams)
            .ToList();

        int n = attendees.Count;
        int i = 0;

        while (i < n)
        {
            int j = i;
            while (j + 1 < n && attendees[j + 1].WeightInGrams == attendees[i].WeightInGrams)
                j++;

            int tieCount = j - i + 1;
            int groupStartRank = i + 1; // 1-indexed rank assigned to all in this group

            int rankingBonus = Math.Max(0, FirstPlaceBonus + 1 - groupStartRank);
            int tieBonus = tieCount > 1 && groupStartRank <= MaxRankedPositions ? 1 : 0;
            decimal points = (decimal)minPoints + rankingBonus + tieBonus;

            for (int k = i; k <= j; k++)
                attendees[k].SetCalculatedPoints(points, groupStartRank);

            i = j + 1;
        }

        foreach (var nonAttendee in results.Where(r => !r.DidAttend))
            nonAttendee.SetCalculatedPoints(0m, 0);
    }
}
