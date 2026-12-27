using FishClubAlginet.Core.Domain.Services;

namespace FishClubAlginet.Application.Features.Competitions;

public record UpdateCompetitionResultCommand(
    Guid ResultId,
    bool DidAttend,
    int WeightInGrams,
    int? BiggestCatchWeight) : IRequest<ErrorOr<Success>>;

public sealed class UpdateCompetitionResultCommandHandler
    : IRequestHandler<UpdateCompetitionResultCommand, ErrorOr<Success>>
{
    private readonly IGenericRepository<CompetitionResult, Guid> _resultRepository;
    private readonly IGenericRepository<Competition, Guid> _competitionRepository;
    private readonly IGenericRepository<League, Guid> _leagueRepository;
    private readonly IPointsCalculator _pointsCalculator;
    private readonly IUnitOfWork _unitOfWork;

    public UpdateCompetitionResultCommandHandler(
        IGenericRepository<CompetitionResult, Guid> resultRepository,
        IGenericRepository<Competition, Guid> competitionRepository,
        IUnitOfWork unitOfWork,
        IGenericRepository<League, Guid> leagueRepository,
        IPointsCalculator pointsCalculator)
    {
        _resultRepository = resultRepository;
        _competitionRepository = competitionRepository;
        _unitOfWork = unitOfWork;
        _leagueRepository = leagueRepository;
        _pointsCalculator = pointsCalculator;
    }

    public async Task<ErrorOr<Success>> Handle(
        UpdateCompetitionResultCommand request,
        CancellationToken cancellationToken)
    {
        var result = await _resultRepository.GetById(request.ResultId);
        if (result is null || result.IsDeleted)
            return Errors.Competition.NotFound;

        var competition = await _competitionRepository.GetById(result.CompetitionId);
        if (competition is null || competition.IsDeleted)
            return Errors.Competition.NotFound;

        if (competition.Status == CompetitionStatus.ResultsValidated)
            return Errors.Competition.AlreadyValidated;

        if (request.WeightInGrams < 0 || request.BiggestCatchWeight is < 0 ||
            request.BiggestCatchWeight > request.WeightInGrams)
            return Error.Validation("Competition.InvalidWeight",
                "Los pesos deben ser positivos o cero y la pieza mayor no puede superar el peso total.");

        result.RecordResult(request.DidAttend, request.WeightInGrams, request.BiggestCatchWeight);

        if (competition.Status == CompetitionStatus.ResultsDraft)
            await DraftScoring.RecalculateAsync(competition, _resultRepository, _leagueRepository, _pointsCalculator);

        var save = await _unitOfWork.SaveChangesAsync(cancellationToken);
        if (save.IsError) return save.Errors;
        return Result.Success;
    }
}
