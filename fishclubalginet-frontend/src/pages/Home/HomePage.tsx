import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Alert,
  Button,
  Center,
  Container,
  Group,
  Loader,
  Modal,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconAlertCircle } from '@tabler/icons-react';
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
  selectNextCompetition,
} from './homeCompetitionUtils';
import HomeHeroCard, { buildCompetitionSubtitle } from './HomeHeroCard';
import HomeSecondaryPanels from './HomeSecondaryPanels';
import type {
  CompetitionDto,
  FishermanProfileDto,
  LeagueDto,
  LeagueStandingsDto,
  MyCompetitionRegistrationDto,
  SeasonBiggestCatchDto,
} from '../../types';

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

      <HomeHeroCard
        league={league}
        isAdmin={isAdmin}
        competitionsError={competitionsError}
        nextCompetition={nextCompetition}
        heroSchedule={heroSchedule}
        myRegistration={myRegistration}
        myProfile={myProfile}
        isRegistered={isRegistered}
        isFull={isFull}
        registrationUnknown={registrationUnknown}
        registering={registering}
        onRetry={() => void loadDashboard()}
        onRequestRegister={() => {
          setRegisterError(null);
          setConfirmModalOpen(true);
        }}
      />

      <HomeSecondaryPanels
        league={league}
        isAdmin={isAdmin}
        nextCompetition={nextCompetition}
        remainingSpots={remainingSpots}
        occupancyPercent={occupancyPercent}
        rankingMode={rankingMode}
        onChangeRankingMode={setRankingMode}
        standingsRows={standingsRows}
        standingsError={standingsError}
        myStanding={myStanding}
        myStandingIndex={myStandingIndex}
        biggestCatch={biggestCatch}
      />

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
