import { describe, it, expect } from 'vitest';
import type { CompetitionDto } from '../../../types';
import {
  selectNextCompetition,
  formatCompetitionTitle,
  formatCompetitionSchedule,
  formatWeightKg,
  formatPoints,
} from '../homeCompetitionUtils';

function makeCompetition(overrides: Partial<CompetitionDto> = {}): CompetitionDto {
  return {
    id: 'comp-1',
    leagueId: 'league-1',
    competitionNumber: 1,
    name: 'Embalse de Tous',
    date: '2026-12-20T00:00:00Z',
    startTime: '07:30:00',
    endTime: '13:30:00',
    venue: 'Embalse de Tous',
    zone: 'Sector Norte',
    subspecialty: 'AguaDulce',
    category: 'Seniors',
    status: 'RegistrationOpen',
    maxSpots: 32,
    participantCount: 24,
    lastUpdateUtc: '2026-12-01T00:00:00Z',
    biggestCatchMinWeightInGrams: 500,
    ...overrides,
  };
}

describe('homeCompetitionUtils', () => {
  const referenceNow = new Date(2026, 11, 12, 9, 0, 0); // 2026-12-12 local

  describe('selectNextCompetition', () => {
    it('devuelve null cuando no hay concursos', () => {
      expect(selectNextCompetition([], referenceNow)).toBeNull();
    });

    it('excluye concursos en ResultsDraft y ResultsValidated aunque tengan fecha futura', () => {
      const comps = [
        makeCompetition({ id: 'c-draft', status: 'ResultsDraft', date: '2026-12-20T00:00:00Z' }),
        makeCompetition({ id: 'c-val', status: 'ResultsValidated', date: '2026-12-22T00:00:00Z' }),
      ];

      expect(selectNextCompetition(comps, referenceNow)).toBeNull();
    });

    it('excluye concursos con fecha anterior a hoy', () => {
      const comps = [
        makeCompetition({ id: 'c-past', date: '2026-12-11T00:00:00Z', status: 'Closed' }),
      ];

      expect(selectNextCompetition(comps, referenceNow)).toBeNull();
    });

    it('incluye un concurso programado para el mismo día de hoy', () => {
      const todayComp = makeCompetition({
        id: 'c-today',
        date: '2026-12-12T00:00:00Z',
        status: 'Closed',
      });

      expect(selectNextCompetition([todayComp], referenceNow)?.id).toBe('c-today');
    });

    it('elige la fecha futura más cercana', () => {
      const later = makeCompetition({ id: 'c-later', date: '2026-12-28T00:00:00Z', competitionNumber: 9 });
      const earlier = makeCompetition({ id: 'c-earlier', date: '2026-12-20T00:00:00Z', competitionNumber: 8 });

      expect(selectNextCompetition([later, earlier], referenceNow)?.id).toBe('c-earlier');
    });

    it('desempata misma fecha por startTime ascendente', () => {
      const lateMorning = makeCompetition({
        id: 'c-10',
        date: '2026-12-20T00:00:00Z',
        startTime: '10:00:00',
      });
      const earlyMorning = makeCompetition({
        id: 'c-07',
        date: '2026-12-20T00:00:00Z',
        startTime: '07:30:00',
      });

      expect(selectNextCompetition([lateMorning, earlyMorning], referenceNow)?.id).toBe('c-07');
    });

    it('desempata misma fecha y hora priorizando RegistrationOpen sobre Planned y Closed', () => {
      const closed = makeCompetition({
        id: 'c-closed',
        date: '2026-12-20T00:00:00Z',
        startTime: '07:30:00',
        status: 'Closed',
        competitionNumber: 1,
      });
      const planned = makeCompetition({
        id: 'c-planned',
        date: '2026-12-20T00:00:00Z',
        startTime: '07:30:00',
        status: 'Planned',
        competitionNumber: 2,
      });
      const open = makeCompetition({
        id: 'c-open',
        date: '2026-12-20T00:00:00Z',
        startTime: '07:30:00',
        status: 'RegistrationOpen',
        competitionNumber: 3,
      });

      expect(selectNextCompetition([closed, planned, open], referenceNow)?.id).toBe('c-open');
      expect(selectNextCompetition([closed, planned], referenceNow)?.id).toBe('c-planned');
    });

    it('desempata misma fecha, hora y estado por competitionNumber y luego por id', () => {
      const num8 = makeCompetition({
        id: 'c-b',
        date: '2026-12-20T00:00:00Z',
        startTime: '07:30:00',
        status: 'RegistrationOpen',
        competitionNumber: 8,
      });
      const num7 = makeCompetition({
        id: 'c-z',
        date: '2026-12-20T00:00:00Z',
        startTime: '07:30:00',
        status: 'RegistrationOpen',
        competitionNumber: 7,
      });
      const num7a = makeCompetition({
        id: 'c-a',
        date: '2026-12-20T00:00:00Z',
        startTime: '07:30:00',
        status: 'RegistrationOpen',
        competitionNumber: 7,
      });

      expect(selectNextCompetition([num8, num7, num7a], referenceNow)?.id).toBe('c-a');
    });
  });

  describe('formateadores sin inventar datos', () => {
    it('usa name si existe, luego venue y por último Jornada N', () => {
      expect(formatCompetitionTitle(makeCompetition({ name: 'Trofeo Tous', venue: 'Tous' }))).toBe(
        'Trofeo Tous',
      );
      expect(formatCompetitionTitle(makeCompetition({ name: null, venue: 'Embalse de Bellús' }))).toBe(
        'Embalse de Bellús',
      );
      expect(formatCompetitionTitle(makeCompetition({ name: '   ', venue: '', competitionNumber: 5 }))).toBe(
        'Jornada 5',
      );
    });

    it('formatea horario omitiendo horas ausentes sin separadores sobrantes', () => {
      const full = formatCompetitionSchedule('2026-12-20T00:00:00Z', '07:30:00', '13:30:00');
      expect(full).toContain('07:30');
      expect(full).toContain('13:30');

      const noTime = formatCompetitionSchedule('2026-12-20T00:00:00Z', '', '');
      expect(noTime).not.toContain('undefined');
      expect(noTime).not.toContain('null');
      expect(noTime.endsWith('·')).toBe(false);
    });

    it('formatea pesos en kg y puntos con sus unidades oficiales', () => {
      expect(formatWeightKg(18500)).toMatch(/18[.,]500\s*kg/);
      expect(formatPoints(132)).toBe('132.0 pts');
    });
  });
});
