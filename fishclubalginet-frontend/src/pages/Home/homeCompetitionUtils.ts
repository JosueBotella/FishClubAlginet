import type { CompetitionDto } from '../../types';

const UPCOMING_STATUS_PRIORITY: Partial<Record<CompetitionDto['status'], number>> = {
  RegistrationOpen: 0,
  Planned: 1,
  Closed: 2,
};

function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function extractDateKey(iso: string): string | null {
  const isoPrefix = /^(\d{4}-\d{2}-\d{2})/.exec(iso?.trim() ?? '');
  if (isoPrefix) {
    return isoPrefix[1];
  }
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return toLocalDateKey(parsed);
}

function normalizeSortTime(timeStr?: string | null): string {
  const trimmed = timeStr?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : '99:99:99';
}

/**
 * Selecciona de forma determinista la próxima jornada visible de la liga activa.
 *
 * Criterio documentado en changes/003-estilo-embalse/deltas.md (FR-PORT-007):
 * 1. Solo estados RegistrationOpen, Planned o Closed (excluye ResultsDraft y ResultsValidated).
 * 2. Fecha calendario igual o posterior a hoy.
 * 3. Orden ascendente por: fecha -> startTime -> prioridad de estado
 *    (RegistrationOpen > Planned > Closed) -> competitionNumber -> id.
 */
export function selectNextCompetition(
  competitions: CompetitionDto[],
  now: Date = new Date()
): CompetitionDto | null {
  const todayKey = toLocalDateKey(now);

  const candidates = competitions
    .map((competition) => ({
      competition,
      dateKey: extractDateKey(competition.date),
      statusPriority: UPCOMING_STATUS_PRIORITY[competition.status],
    }))
    .filter(
      (item): item is { competition: CompetitionDto; dateKey: string; statusPriority: number } =>
        item.statusPriority !== undefined &&
        item.dateKey !== null &&
        item.dateKey >= todayKey
    );

  if (candidates.length === 0) {
    return null;
  }

  candidates.sort((a, b) => {
    const byDate = a.dateKey.localeCompare(b.dateKey);
    if (byDate !== 0) return byDate;

    const byTime = normalizeSortTime(a.competition.startTime).localeCompare(
      normalizeSortTime(b.competition.startTime)
    );
    if (byTime !== 0) return byTime;

    const byStatus = a.statusPriority - b.statusPriority;
    if (byStatus !== 0) return byStatus;

    const byNumber = a.competition.competitionNumber - b.competition.competitionNumber;
    if (byNumber !== 0) return byNumber;

    return a.competition.id.localeCompare(b.competition.id);
  });

  return candidates[0].competition;
}

export function formatCompetitionTitle(competition: CompetitionDto): string {
  const name = competition.name?.trim();
  if (name) return name;

  const venue = competition.venue?.trim();
  if (venue) return venue;

  return `Jornada ${competition.competitionNumber}`;
}

export function formatCompetitionDate(dateIso: string): string {
  const dateKey = extractDateKey(dateIso);
  let date: Date;

  if (dateKey) {
    const [year, month, day] = dateKey.split('-').map(Number);
    date = new Date(year, month - 1, day, 12, 0, 0);
  } else {
    date = new Date(dateIso);
  }

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const formatted = date.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function formatTimeShort(timeStr?: string | null): string | null {
  const trimmed = timeStr?.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, 5);
}

export function formatCompetitionSchedule(
  dateIso: string,
  startTime?: string | null,
  endTime?: string | null
): string {
  const datePart = formatCompetitionDate(dateIso);
  const start = formatTimeShort(startTime);
  const end = formatTimeShort(endTime);

  let timePart = '';
  if (start && end) {
    timePart = `${start} – ${end}`;
  } else if (start) {
    timePart = start;
  } else if (end) {
    timePart = end;
  }

  return [datePart, timePart].filter(Boolean).join(' · ');
}

export function formatWeightKg(weightInGrams: number): string {
  return `${(weightInGrams / 1000).toLocaleString('es-ES', {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  })} kg`;
}

export function formatPoints(points: number): string {
  return `${Number(points).toFixed(1)} pts`;
}
