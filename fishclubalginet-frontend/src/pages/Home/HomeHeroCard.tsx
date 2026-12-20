import { Link } from 'react-router-dom';
import { Button, Group, Stack, Text } from '@mantine/core';
import { Routes } from '../../constants';
import { EMBALSE_COLORS } from '../../theme/theme';
import embalseHeroUrl from '../../assets/embalse-hero.svg';
import { formatCompetitionTitle } from './homeCompetitionUtils';
import type {
  CompetitionDto,
  FishermanProfileDto,
  LeagueDto,
  MyCompetitionRegistrationDto,
} from '../../types';

export function buildCompetitionSubtitle(competition: CompetitionDto, league: LeagueDto): string {
  const title = formatCompetitionTitle(competition);
  const parts: string[] = [`Jornada ${competition.competitionNumber}`];

  if (league.name?.trim()) {
    parts.push(league.name.trim());
  }

  const venue = competition.venue?.trim();
  const zone = competition.zone?.trim();
  if (venue && venue !== title) {
    parts.push(zone ? `${venue} (${zone})` : venue);
  } else if (zone) {
    parts.push(zone);
  }

  return parts.join(' · ');
}

function getHeroTag(
  competition: CompetitionDto,
  isAdmin: boolean,
  isRegistered: boolean,
  isFull: boolean
): { label: string; className: string } {
  if (!isAdmin && isRegistered) {
    return { label: 'Inscripción confirmada', className: 'embalse-tag embalse-tag--open' };
  }
  if (competition.status === 'RegistrationOpen') {
    if (!isAdmin && isFull) {
      return { label: 'Aforo completo', className: 'embalse-tag embalse-tag--closed' };
    }
    return { label: 'Inscripción abierta', className: 'embalse-tag embalse-tag--open' };
  }
  if (competition.status === 'Closed') {
    return { label: 'Inscripción cerrada', className: 'embalse-tag embalse-tag--closed' };
  }
  return { label: 'Planificado', className: 'embalse-tag embalse-tag--neutral' };
}

interface HomeHeroCardProps {
  league: LeagueDto;
  isAdmin: boolean;
  competitionsError: string | null;
  nextCompetition: CompetitionDto | null;
  heroSchedule: string;
  myRegistration: MyCompetitionRegistrationDto | null;
  myProfile: FishermanProfileDto | null;
  isRegistered: boolean;
  isFull: boolean;
  registrationUnknown: boolean;
  registering: boolean;
  onRetry: () => void;
  onRequestRegister: () => void;
}

export default function HomeHeroCard({
  league,
  isAdmin,
  competitionsError,
  nextCompetition,
  heroSchedule,
  myRegistration,
  myProfile,
  isRegistered,
  isFull,
  registrationUnknown,
  registering,
  onRetry,
  onRequestRegister,
}: HomeHeroCardProps) {
  const heroTag = nextCompetition
    ? getHeroTag(nextCompetition, isAdmin, isRegistered, isFull)
    : null;

  return (
    <article className="embalse-hero">
      <img src={embalseHeroUrl} alt="" aria-hidden="true" className="embalse-hero-art" />
      <div className="embalse-hero-content">
        {competitionsError ? (
          <>
            <span className="embalse-tag embalse-tag--closed">Consulta no disponible</span>
            <h2 className="embalse-hero-title">No se pudo consultar la próxima jornada</h2>
            <p className="embalse-hero-meta">{competitionsError}</p>
            <Button type="button" className="embalse-cta" onClick={onRetry}>
              Reintentar
            </Button>
          </>
        ) : !nextCompetition ? (
          <>
            <span className="embalse-tag embalse-tag--neutral">Sin próximas jornadas</span>
            <h2 className="embalse-hero-title">No hay próximas jornadas programadas</h2>
            <p className="embalse-hero-meta">
              Esta liga no tiene concursos pendientes o con inscripción abierta en este momento.
              La clasificación de la temporada sigue disponible más abajo.
            </p>
            <Button
              component={Link}
              to={Routes.competitionsFor(league.id)}
              className="embalse-cta"
            >
              {isAdmin ? 'Gestionar concursos →' : 'Ver concursos de la liga →'}
            </Button>
          </>
        ) : (
          <>
            {heroTag && <span className={heroTag.className}>{heroTag.label}</span>}
            <h2 className="embalse-hero-title">{formatCompetitionTitle(nextCompetition)}</h2>
            <p className="embalse-hero-meta">
              {heroSchedule && (
                <>
                  {heroSchedule}
                  <br />
                </>
              )}
              {buildCompetitionSubtitle(nextCompetition, league)}
            </p>

            {!isAdmin && isRegistered && myRegistration?.assignedSpotNumber != null && (
              <Text fw={700} c={EMBALSE_COLORS.mintBg} mb="md">
                Pesquera #{myRegistration.assignedSpotNumber}
              </Text>
            )}

            {!isAdmin && !isRegistered && nextCompetition.status === 'RegistrationOpen' && isFull && (
              <Text fw={600} c={EMBALSE_COLORS.rankFirstBg} mb="md">
                Las {nextCompetition.maxSpots} plazas disponibles están cubiertas.
              </Text>
            )}

            {!isAdmin && !isRegistered && nextCompetition.status === 'Closed' && (
              <Text fw={600} c={EMBALSE_COLORS.rankFirstBg} mb="md">
                El plazo de inscripción está cerrado.
              </Text>
            )}

            {!isAdmin && !isRegistered && nextCompetition.status === 'Planned' && (
              <Text fw={600} c="rgba(255, 255, 255, 0.92)" mb="md">
                La inscripción aún no está abierta.
              </Text>
            )}

            {!isAdmin &&
              !isRegistered &&
              nextCompetition.status === 'RegistrationOpen' &&
              !isFull &&
              !registrationUnknown &&
              !myProfile && (
                <Text fw={600} c={EMBALSE_COLORS.rankFirstBg} mb="md">
                  Necesitas una ficha de pescador vinculada para inscribirte.
                </Text>
              )}

            <Group gap="sm" wrap="wrap">
              {isAdmin ? (
                <Button
                  component={Link}
                  to={Routes.competitionsFor(league.id)}
                  className="embalse-cta"
                >
                  Gestionar concurso →
                </Button>
              ) : isRegistered ? (
                <Button component={Link} to={Routes.Profile} className="embalse-cta">
                  Ver mi inscripción →
                </Button>
              ) : nextCompetition.status === 'RegistrationOpen' && !isFull ? (
                registrationUnknown ? (
                  <Stack gap="xs">
                    <Text role="alert">No se pudo comprobar tu inscripción.</Text>
                    <Button className="embalse-secondary-btn" onClick={onRetry}>
                      Reintentar
                    </Button>
                  </Stack>
                ) : myProfile ? (
                  <Button
                    type="button"
                    className="embalse-cta"
                    loading={registering}
                    onClick={onRequestRegister}
                  >
                    Inscribirme →
                  </Button>
                ) : (
                  <Button component={Link} to={Routes.Profile} className="embalse-cta">
                    Ir a mi perfil →
                  </Button>
                )
              ) : nextCompetition.status === 'Planned' ? (
                <Button
                  component={Link}
                  to={Routes.competitionsFor(league.id)}
                  className="embalse-secondary-btn"
                >
                  Ver concursos de la liga →
                </Button>
              ) : (
                <Button
                  component={Link}
                  to={Routes.competitionResultsFor(nextCompetition.id)}
                  className="embalse-secondary-btn"
                >
                  Ver concurso →
                </Button>
              )}
            </Group>
          </>
        )}
      </div>
    </article>
  );
}
