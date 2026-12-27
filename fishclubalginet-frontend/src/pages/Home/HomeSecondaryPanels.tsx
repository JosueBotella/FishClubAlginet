import { MemberPhoto } from '../../components/MemberPhoto';
import { Link } from 'react-router-dom';
import {
  Alert,
  Anchor,
  Button,
  Group,
  Progress,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { IconCalendar, IconCrown } from '@tabler/icons-react';
import { Routes } from '../../constants';
import { EMBALSE_COLORS } from '../../theme/theme';
import { formatPoints, formatWeightKg } from './homeCompetitionUtils';
import type {
  CompetitionDto,
  LeagueDto,
  LeagueFishermanStandingDto,
  SeasonBiggestCatchDto,
} from '../../types';

interface HomeSecondaryPanelsProps {
  league: LeagueDto;
  isAdmin: boolean;
  nextCompetition: CompetitionDto | null;
  remainingSpots: number;
  occupancyPercent: number;
  rankingMode: 'points' | 'weight';
  onChangeRankingMode: (mode: 'points' | 'weight') => void;
  standingsRows: LeagueFishermanStandingDto[];
  standingsError: string | null;
  myStanding: LeagueFishermanStandingDto | null;
  myStandingIndex: number;
  biggestCatch: SeasonBiggestCatchDto | null;
}

export default function HomeSecondaryPanels({
  league,
  isAdmin,
  nextCompetition,
  remainingSpots,
  occupancyPercent,
  rankingMode,
  onChangeRankingMode,
  standingsRows,
  standingsError,
  myStanding,
  myStandingIndex,
  biggestCatch,
}: HomeSecondaryPanelsProps) {
  return (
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
              onClick={() => onChangeRankingMode('points')}
            >
              Puntos
            </button>
            <button
              type="button"
              className="embalse-toggle-btn"
              aria-pressed={rankingMode === 'weight'}
              onClick={() => onChangeRankingMode('weight')}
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
                <span className="embalse-rank-name"><MemberPhoto id={row.fishermanId} name={row.fullName}/></span>
                <b className="embalse-rank-value">
                  {rankingMode === 'points'
                    ? formatPoints(row.pointsAfterDiscard)
                    : formatWeightKg(row.totalWeightGrams)}
                </b>
              </li>
            ))}
          </ol>
        )}

        <Group mt="sm">
          <Anchor
            component={Link}
            to={Routes.standingsFor(league.id)}
            fw={700}
            c={EMBALSE_COLORS.selectedBg}
            className="embalse-text-link"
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
                <MemberPhoto id={biggestCatch.fishermanId} name={biggestCatch.fishermanName}/>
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
  );
}
