import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Alert,
  Anchor,
  Button,
  Center,
  Container,
  Group,
  Loader,
  Modal,
  Progress,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconAlertCircle, IconCalendar, IconCrown } from '@tabler/icons-react';
import { useAuth } from '../../hooks';
import { Routes } from '../../constants';
import {
  getActiveLeague,
  getLeagueStandings,
  getSeasonBiggestCatch,
} from '../../api/leaguesApi';
import {
  getCompetitionsByLeague,
  getMyRegistrations,
  registerFisherman,
} from '../../api/competitionsApi';
import { getMyProfile } from '../../api/fishermenApi';
import { getApiErrorMessage } from '../../utils/errorUtils';
import { EMBALSE_COLORS } from '../../theme/theme';
import embalseHeroUrl from '../../assets/embalse-hero.svg';
import {
  formatCompetitionSchedule,
  formatCompetitionTitle,
  formatPoints,
  formatWeightKg,
  selectNextCompetition,
} from './homeCompetitionUtils';
import type {
  CompetitionDto,
  FishermanProfileDto,
  LeagueDto,
  LeagueStandingsDto,
  MyCompetitionRegistrationDto,
  SeasonBiggestCatchDto,
} from '../../types';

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

function buildCompetitionSubtitle(competition: CompetitionDto, league: LeagueDto): string {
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

export default function HomePage() {
  const { hasRole } = useAuth();
  const isAdmin = hasRole('Admin');

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [league, setLeague] = useState<LeagueDto | null>(null);
  const [competitions, setCompetitions] = useState<CompetitionDto[]>([]);
  const [competitionsError, setCompetitionsError] = useState<string | null>(null);
  const [standings, setStandings] = useState<LeagueStandingsDto | null>(null);
  const [standingsError, setStandingsError] = useState<string | null>(null);
  const [biggestCatch, setBiggestCatch] = useState<SeasonBiggestCatchDto | null>(null);
  const [myRegistrations, setMyRegistrations] = useState<MyCompetitionRegistrationDto[]>([]);
  const [myProfile, setMyProfile] = useState<FishermanProfileDto | null>(null);

  const [rankingMode, setRankingMode] = useState<'points' | 'weight'>('points');
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [registrationUnknown, setRegistrationUnknown] = useState(false);
  const [registerError, setRegisterError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    setCompetitionsError(null);
    setStandingsError(null);

    try {
      const activeLeague = await getActiveLeague();
      if (!activeLeague) {
        setLeague(null);
        setCompetitions([]);
        setStandings(null);
        setBiggestCatch(null);
        setMyRegistrations([]);
        setMyProfile(null);
        return;
      }

      setLeague(activeLeague);

      const [competitionsResult, standingsResult, biggestCatchResult, regsResult, profileResult] =
        await Promise.allSettled([
          getCompetitionsByLeague(activeLeague.id),
          getLeagueStandings(activeLeague.id),
          getSeasonBiggestCatch(activeLeague.id),
          isAdmin ? Promise.resolve<MyCompetitionRegistrationDto[]>([]) : getMyRegistrations(),
          isAdmin ? Promise.resolve<FishermanProfileDto | null>(null) : getMyProfile(),
        ]);

      if (competitionsResult.status === 'fulfilled') {
        setCompetitions(competitionsResult.value);
      } else {
        setCompetitions([]);
        setCompetitionsError('No se pudo consultar la próxima jornada.');
      }

      if (standingsResult.status === 'fulfilled') {
        setStandings(standingsResult.value);
      } else {
        setStandings(null);
        setStandingsError('No se pudo cargar la clasificación en este momento.');
      }

      if (biggestCatchResult.status === 'fulfilled') {
        setBiggestCatch(biggestCatchResult.value);
      } else {
        setBiggestCatch(null);
      }

      setRegistrationUnknown(regsResult.status === 'rejected' || profileResult.status === 'rejected');
      if (regsResult.status === 'fulfilled') {
        setMyRegistrations(regsResult.value);
      } else {
        setMyRegistrations([]);
      }

      if (profileResult.status === 'fulfilled') {
        setMyProfile(profileResult.value);
      } else {
        setMyProfile(null);
      }
    } catch {
      setLoadError('No se pudieron cargar los datos de la portada. Inténtalo de nuevo más tarde.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const nextCompetition = useMemo(() => selectNextCompetition(competitions), [competitions]);

  const myRegistration = useMemo(
    () =>
      nextCompetition
        ? myRegistrations.find((r) => r.competitionId === nextCompetition.id) ?? null
        : null,
    [myRegistrations, nextCompetition]
  );

  const isRegistered = Boolean(myRegistration);
  const isFull = Boolean(
    nextCompetition &&
      nextCompetition.maxSpots > 0 &&
      nextCompetition.participantCount >= nextCompetition.maxSpots
  );
  const remainingSpots = nextCompetition
    ? Math.max(0, nextCompetition.maxSpots - nextCompetition.participantCount)
    : 0;
  const occupancyPercent =
    nextCompetition && nextCompetition.maxSpots > 0
      ? Math.min(100, Math.round((nextCompetition.participantCount / nextCompetition.maxSpots) * 100))
      : 0;

  const standingsRows =
    rankingMode === 'points' ? (standings?.byPoints ?? []) : (standings?.byWeight ?? []);

  const myStandingIndex = useMemo(() => {
    if (isAdmin || !myProfile || !standings) return -1;
    return standings.byPoints.findIndex((row) => row.fishermanId === myProfile.id);
  }, [isAdmin, myProfile, standings]);

  const myStanding =
    myStandingIndex >= 0 && standings ? standings.byPoints[myStandingIndex] : null;

  const handleConfirmRegistration = async () => {
    if (!nextCompetition || !myProfile || !league || registrationUnknown || registering) return;

    setRegistering(true);
    setRegisterError(null);
    try {
      await registerFisherman(nextCompetition.id, myProfile.id);
      notifications.show({
        title: 'Inscripción realizada',
        message: `Te has inscrito en ${formatCompetitionTitle(nextCompetition)}.`,
        color: EMBALSE_COLORS.selectedBg,
      });
      setConfirmModalOpen(false);

      const [updatedComps, updatedRegs] = await Promise.allSettled([
        getCompetitionsByLeague(league.id),
        getMyRegistrations(),
      ]);
      if (updatedComps.status === 'fulfilled') setCompetitions(updatedComps.value);
      if (updatedRegs.status === 'fulfilled') setMyRegistrations(updatedRegs.value);
      setRegistrationUnknown(
        updatedRegs.status === 'rejected' ||
          !updatedRegs.value.some((entry) => entry.competitionId === nextCompetition.id)
      );
    } catch (err: unknown) {
      setRegisterError(getApiErrorMessage(err, 'No se pudo completar la inscripción.'));
    } finally {
      setRegistering(false);
    }
  };

  if (loading) {
    return (
      <Container size={1130} py="xl">
        <Center py="xl">
          <Stack align="center" gap="sm" role="status" aria-live="polite">
            <Loader color={EMBALSE_COLORS.selectedBg} size="md" />
            <Text c={EMBALSE_COLORS.textMuted} fw={600}>
              Cargando resumen de la temporada...
            </Text>
          </Stack>
        </Center>
      </Container>
    );
  }

  if (loadError) {
    return (
      <Container size={1130} py="xl">
        <section className="embalse-surface">
          <Alert
            role="alert"
            icon={<IconAlertCircle size={20} aria-hidden="true" />}
            color="red"
            variant="light"
            mb="md"
            styles={{
              root: {
                backgroundColor: EMBALSE_COLORS.errorBg,
                border: `1px solid ${EMBALSE_COLORS.errorBorder}`,
              },
              message: { color: EMBALSE_COLORS.errorText, fontWeight: 600 },
            }}
          >
            {loadError}
          </Alert>
          <Button type="button" className="embalse-cta" onClick={() => void loadDashboard()}>
            Reintentar
          </Button>
        </section>
      </Container>
    );
  }

  if (!league) {
    return (
      <Container size={1130} py="xl">
        <article className="embalse-hero">
          <img src={embalseHeroUrl} alt="" aria-hidden="true" className="embalse-hero-art" />
          <div className="embalse-hero-content">
            <span className="embalse-tag embalse-tag--neutral">Sin liga activa</span>
            <h1 className="embalse-hero-title">
              No hay ninguna liga activa en este momento.
            </h1>
            <p className="embalse-hero-meta">
              Cuando se active una temporada verás aquí la próxima jornada y la clasificación del
              club.
            </p>
            {isAdmin && (
              <Button component={Link} to={Routes.Leagues} className="embalse-cta">
                Ir a gestión de ligas →
              </Button>
            )}
          </div>
        </article>
      </Container>
    );
  }

  const heroTag = nextCompetition
    ? getHeroTag(nextCompetition, isAdmin, isRegistered, isFull)
    : null;
  const heroSchedule = nextCompetition
    ? formatCompetitionSchedule(
        nextCompetition.date,
        nextCompetition.startTime,
        nextCompetition.endTime
      )
    : '';

  return (
    <Container size={1130} py={{ base: 'xs', sm: 'lg' }} px={{ base: 0, sm: 'md' }}>
      <Text
        size="xs"
        fw={700}
        tt="uppercase"
        lts="0.06em"
        c={EMBALSE_COLORS.textMuted}
      >
        {league.name} · Temporada {league.year}
      </Text>
      <Title
        order={1}
        fz={{ base: 29, sm: 42 }}
        lh={1.12}
        mt={6}
        mb="lg"
        c={EMBALSE_COLORS.textPrimary}
        style={{ letterSpacing: '-0.03em', overflowWrap: 'anywhere' }}
      >
        {isAdmin ? 'Resumen del club' : 'Tu próximo concurso'}
      </Title>

      {/* Tarjeta protagonista de la próxima jornada */}
      <article className="embalse-hero">
        <img src={embalseHeroUrl} alt="" aria-hidden="true" className="embalse-hero-art" />
        <div className="embalse-hero-content">
          {competitionsError ? (
            <>
              <span className="embalse-tag embalse-tag--closed">Consulta no disponible</span>
              <h2 className="embalse-hero-title">No se pudo consultar la próxima jornada</h2>
              <p className="embalse-hero-meta">{competitionsError}</p>
              <Button type="button" className="embalse-cta" onClick={() => void loadDashboard()}>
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
                !registrationUnknown && !myProfile && (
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
                      <Button className="embalse-secondary-btn" onClick={() => void loadDashboard()}>
                        Reintentar
                      </Button>
                    </Stack>
                  ) : myProfile ? (
                    <Button
                      type="button"
                      className="embalse-cta"
                      loading={registering}
                      onClick={() => {
                        setRegisterError(null);
                        setConfirmModalOpen(true);
                      }}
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

      {/* Bloques secundarios: clasificación y panel por rol + pieza mayor */}
      <div className="embalse-grid">
        <section className="embalse-surface" aria-labelledby="home-standings-heading">
          <Group justify="space-between" align="center" gap="sm" wrap="wrap">
            <Title
              order={2}
              id="home-standings-heading"
              fz={23}
              c={EMBALSE_COLORS.textPrimary}
              style={{ letterSpacing: '-0.02em' }}
            >
              Clasificación
            </Title>
            <nav aria-label="Modalidad de clasificación" className="embalse-toggle-group">
              <button
                type="button"
                className="embalse-toggle-btn"
                aria-pressed={rankingMode === 'points'}
                onClick={() => setRankingMode('points')}
              >
                Puntos
              </button>
              <button
                type="button"
                className="embalse-toggle-btn"
                aria-pressed={rankingMode === 'weight'}
                onClick={() => setRankingMode('weight')}
              >
                Peso
              </button>
            </nav>
          </Group>

          {standingsError ? (
            <Alert role="alert" color="red" variant="light" mt="md">
              {standingsError}
            </Alert>
          ) : standingsRows.length === 0 ? (
            <Text mt="md" c={EMBALSE_COLORS.textMuted}>
              Sin resultados publicados todavía en esta liga.
            </Text>
          ) : (
            <ol
              className="embalse-rank-list"
              aria-label={`Clasificación por ${rankingMode === 'points' ? 'puntos' : 'peso'}`}
            >
              {standingsRows.slice(0, 5).map((row, index) => (
                <li key={row.fishermanId} className="embalse-rank-item">
                  <em className="embalse-rank-chip">{index + 1}</em>
                  <span className="embalse-rank-name">{row.fullName}</span>
                  <b className="embalse-rank-value">
                    {rankingMode === 'points'
                      ? formatPoints(row.pointsAfterDiscard)
                      : formatWeightKg(row.totalWeightGrams)}
                  </b>
                </li>
              ))}
            </ol>
          )}

          <Group mt="md">
            <Anchor
              component={Link}
              to={Routes.standingsFor(league.id)}
              fw={700}
              c={EMBALSE_COLORS.selectedBg}
            >
              Ver clasificación completa →
            </Anchor>
          </Group>
        </section>

        <div className="embalse-side-stack">
          {isAdmin && nextCompetition && (
            <section className="embalse-surface" aria-labelledby="home-admin-spots-heading">
              <Title
                order={2}
                id="home-admin-spots-heading"
                fz={23}
                c={EMBALSE_COLORS.textPrimary}
                mb="sm"
                style={{ letterSpacing: '-0.02em' }}
              >
                Inscripciones
              </Title>
              <Text mb="sm">
                <strong>
                  {nextCompetition.participantCount} de {nextCompetition.maxSpots}
                </strong>{' '}
                plazas ocupadas
              </Text>
              <Progress
                value={occupancyPercent}
                color={EMBALSE_COLORS.progressFill}
                size="lg"
                radius="xl"
                aria-label="Plazas ocupadas"
                mb="sm"
              />
              <Text c={EMBALSE_COLORS.textMuted} mb="md">
                {remainingSpots > 0
                  ? `Quedan ${remainingSpots} ${remainingSpots === 1 ? 'plaza libre' : 'plazas libres'}.`
                  : 'Aforo completo.'}
              </Text>
              <Button
                component={Link}
                to={Routes.competitionResultsFor(nextCompetition.id)}
                className="embalse-secondary-btn"
                fullWidth
              >
                Ver inscritos y resultados
              </Button>
            </section>
          )}

          {!isAdmin && (
            <section className="embalse-surface" aria-labelledby="home-season-heading">
              <Title
                order={2}
                id="home-season-heading"
                fz={23}
                c={EMBALSE_COLORS.textPrimary}
                mb="sm"
                style={{ letterSpacing: '-0.02em' }}
              >
                Tu temporada
              </Title>
              {myStanding ? (
                <>
                  <Text mb="xs">
                    <strong>{myStandingIndex + 1}.º puesto</strong> por puntos
                  </Text>
                  <Text mb="xs">
                    {formatPoints(myStanding.pointsAfterDiscard)} ·{' '}
                    {formatWeightKg(myStanding.totalWeightGrams)}
                  </Text>
                  <Text c={EMBALSE_COLORS.textMuted} mb="md">
                    Has participado en {myStanding.competitionsAttended}{' '}
                    {myStanding.competitionsAttended === 1 ? 'jornada' : 'jornadas'}
                    {league.competitionsCount > 0 ? ` de ${league.competitionsCount}` : ''}.
                  </Text>
                </>
              ) : (
                <Text c={EMBALSE_COLORS.textMuted} mb="md">
                  Todavía no tienes resultados puntuados en esta temporada.
                </Text>
              )}
              <Button
                component={Link}
                to={Routes.Profile}
                className="embalse-secondary-btn"
                fullWidth
              >
                Ir a mi perfil
              </Button>
            </section>
          )}

          <section className="embalse-surface" aria-labelledby="home-biggest-catch-heading">
            <Group gap="xs" mb="sm">
              <ThemeIcon
                variant="filled"
                color={EMBALSE_COLORS.rankFirstBg}
                size="md"
                radius="md"
                styles={{
                  root: {
                    backgroundColor: EMBALSE_COLORS.rankFirstBg,
                    color: EMBALSE_COLORS.ctaText,
                  },
                }}
              >
                <IconCrown size={18} aria-hidden="true" />
              </ThemeIcon>
              <Title
                order={2}
                id="home-biggest-catch-heading"
                fz={21}
                c={EMBALSE_COLORS.textPrimary}
                style={{ letterSpacing: '-0.02em' }}
              >
                Pieza Mayor del Año
              </Title>
            </Group>
            {!biggestCatch ? (
              <Text c={EMBALSE_COLORS.textMuted}>Sin pieza mayor registrada todavía.</Text>
            ) : (
              <Stack gap={4}>
                <Text fw={700} fz="lg">
                  {biggestCatch.fishermanName}
                </Text>
                <Text
                  fw={800}
                  fz={26}
                  c={EMBALSE_COLORS.selectedBg}
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {formatWeightKg(biggestCatch.weightInGrams)}
                </Text>
                <Group gap={6} mt={2}>
                  <IconCalendar size={16} color={EMBALSE_COLORS.textMuted} aria-hidden="true" />
                  <Text size="sm" c={EMBALSE_COLORS.textMuted}>
                    {biggestCatch.competitionName || `Concurso ${biggestCatch.competitionNumber}`}
                    {biggestCatch.competitionDate
                      ? ` · ${new Date(biggestCatch.competitionDate).toLocaleDateString('es-ES')}`
                      : ''}
                  </Text>
                </Group>
              </Stack>
            )}
          </section>
        </div>
      </div>

      {/* Modal de confirmación de inscripción real del socio */}
      <Modal
        opened={confirmModalOpen}
        onClose={() => {
          if (!registering) setConfirmModalOpen(false);
        }}
        title="¿Confirmas tu inscripción?"
      >
        {nextCompetition && (
          <Stack gap="md">
            <div>
              <Text fw={700}>{formatCompetitionTitle(nextCompetition)}</Text>
              {heroSchedule && (
                <Text size="sm" c={EMBALSE_COLORS.textMuted}>
                  {heroSchedule}
                </Text>
              )}
              <Text size="sm" c={EMBALSE_COLORS.textMuted}>
                {buildCompetitionSubtitle(nextCompetition, league)}
              </Text>
            </div>

            {registerError && (
              <Alert
                role="alert"
                icon={<IconAlertCircle size={18} aria-hidden="true" />}
                color="red"
                variant="light"
                styles={{
                  root: {
                    backgroundColor: EMBALSE_COLORS.errorBg,
                    border: `1px solid ${EMBALSE_COLORS.errorBorder}`,
                  },
                  message: { color: EMBALSE_COLORS.errorText, fontWeight: 600 },
                }}
              >
                {registerError}
              </Alert>
            )}

            <Group gap="sm" wrap="wrap">
              <Button
                type="button"
                className="embalse-cta"
                loading={registering}
                onClick={() => void handleConfirmRegistration()}
              >
                Confirmar inscripción
              </Button>
              <Button
                type="button"
                className="embalse-secondary-btn"
                disabled={registering}
                onClick={() => setConfirmModalOpen(false)}
              >
                Volver
              </Button>
            </Group>
          </Stack>
        )}
      </Modal>
    </Container>
  );
}
