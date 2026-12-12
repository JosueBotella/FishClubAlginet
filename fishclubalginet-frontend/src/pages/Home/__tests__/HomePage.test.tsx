import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { renderWithProviders } from '../../../test/renderWithProviders';
import HomePage from '../HomePage';
import type {
  AuthUser,
  CompetitionDto,
  FishermanProfileDto,
  LeagueDto,
  LeagueStandingsDto,
  MyCompetitionRegistrationDto,
  SeasonBiggestCatchDto,
} from '../../../types';

const mockUseAuth = vi.fn<() => {
  user: AuthUser | null;
  hasRole: (role: string) => boolean;
}>();

vi.mock('../../../hooks', () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock('../../../api/leaguesApi', () => ({
  getActiveLeague: vi.fn(),
  getLeagueStandings: vi.fn(),
  getSeasonBiggestCatch: vi.fn(),
}));

vi.mock('../../../api/competitionsApi', () => ({
  getCompetitionsByLeague: vi.fn(),
  getMyRegistrations: vi.fn(),
  registerFisherman: vi.fn(),
}));

vi.mock('../../../api/fishermenApi', () => ({
  getMyProfile: vi.fn(),
}));

import {
  getActiveLeague,
  getLeagueStandings,
  getSeasonBiggestCatch,
} from '../../../api/leaguesApi';
import {
  getCompetitionsByLeague,
  getMyRegistrations,
  registerFisherman,
} from '../../../api/competitionsApi';
import { getMyProfile } from '../../../api/fishermenApi';

const mockedGetActiveLeague = getActiveLeague as ReturnType<typeof vi.fn>;
const mockedGetLeagueStandings = getLeagueStandings as ReturnType<typeof vi.fn>;
const mockedGetSeasonBiggestCatch = getSeasonBiggestCatch as ReturnType<typeof vi.fn>;
const mockedGetCompetitionsByLeague = getCompetitionsByLeague as ReturnType<typeof vi.fn>;
const mockedGetMyRegistrations = getMyRegistrations as ReturnType<typeof vi.fn>;
const mockedRegisterFisherman = registerFisherman as ReturnType<typeof vi.fn>;
const mockedGetMyProfile = getMyProfile as ReturnType<typeof vi.fn>;

function futureIso(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}T00:00:00Z`;
}

const mockLeague: LeagueDto = {
  id: 'league-2026',
  name: 'Liga Social',
  year: 2026,
  isActive: true,
  isArchived: false,
  minPoints: 5,
  worstResultsToDiscard: 1,
  competitionsCount: 7,
  lastUpdateUtc: '2026-12-01T00:00:00Z',
};

const mockStandings: LeagueStandingsDto = {
  leagueId: 'league-2026',
  leagueName: 'Liga Social',
  year: 2026,
  worstResultsToDiscard: 1,
  byPoints: [
    {
      fishermanId: 10,
      fullName: 'A. Ferrer',
      totalWeightGrams: 21400,
      totalPoints: 158,
      pointsAfterDiscard: 148,
      competitionsAttended: 7,
    },
    {
      fishermanId: 20,
      fullName: 'M. Vidal',
      totalWeightGrams: 24800,
      totalPoints: 150,
      pointsAfterDiscard: 145,
      competitionsAttended: 7,
    },
    {
      fishermanId: 30,
      fullName: 'J. Martí',
      totalWeightGrams: 18500,
      totalPoints: 137,
      pointsAfterDiscard: 132,
      competitionsAttended: 6,
    },
  ],
  byWeight: [
    {
      fishermanId: 20,
      fullName: 'M. Vidal',
      totalWeightGrams: 24800,
      totalPoints: 150,
      pointsAfterDiscard: 145,
      competitionsAttended: 7,
    },
    {
      fishermanId: 10,
      fullName: 'A. Ferrer',
      totalWeightGrams: 21400,
      totalPoints: 158,
      pointsAfterDiscard: 148,
      competitionsAttended: 7,
    },
    {
      fishermanId: 30,
      fullName: 'J. Martí',
      totalWeightGrams: 18500,
      totalPoints: 137,
      pointsAfterDiscard: 132,
      competitionsAttended: 6,
    },
  ],
};

const mockBiggestCatch: SeasonBiggestCatchDto = {
  leagueId: 'league-2026',
  leagueName: 'Liga Social',
  fishermanId: 20,
  fishermanName: 'M. Vidal',
  weightInGrams: 3420,
  competitionId: 'comp-prev',
  competitionName: 'Embalse de Bellús',
  competitionNumber: 6,
  competitionDate: '2026-11-15T00:00:00Z',
};

const mockProfile: FishermanProfileDto = {
  id: 30,
  firstName: 'Joan',
  lastName: 'Martí',
  dateOfBirth: '1988-05-10T00:00:00Z',
  documentType: 'Dni',
  documentNumber: '12345678A',
  federationLicense: 'FED-30',
  federationNumber: null,
  regionalLicense: null,
  street: 'C/ Valencia',
  number: '4',
  floorDoor: '',
  zipCode: '46230',
  city: 'Alginet',
  province: 'Valencia',
};

function makeOpenCompetition(overrides: Partial<CompetitionDto> = {}): CompetitionDto {
  return {
    id: 'comp-8',
    leagueId: 'league-2026',
    competitionNumber: 8,
    name: 'Embalse de Tous',
    date: futureIso(10),
    startTime: '07:30:00',
    endTime: '13:30:00',
    venue: 'Embalse de Tous',
    zone: 'Zona A',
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

function setFishermanRole() {
  mockUseAuth.mockReturnValue({
    user: { id: 'u-socio', email: 'socio@alginet.es', roles: ['Fisherman'] },
    hasRole: (role) => role === 'Fisherman',
  });
}

function setAdminRole() {
  mockUseAuth.mockReturnValue({
    user: { id: 'u-admin', email: 'admin@alginet.es', roles: ['Admin'] },
    hasRole: (role) => role === 'Admin',
  });
}

function renderHome() {
  return renderWithProviders(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  );
}

describe('HomePage — Portada Embalse por rol y estados (FR-PORT-007, NFR-008)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setFishermanRole();
    mockedGetActiveLeague.mockResolvedValue(mockLeague);
    mockedGetLeagueStandings.mockResolvedValue(mockStandings);
    mockedGetSeasonBiggestCatch.mockResolvedValue(mockBiggestCatch);
    mockedGetCompetitionsByLeague.mockResolvedValue([makeOpenCompetition()]);
    mockedGetMyRegistrations.mockResolvedValue([]);
    mockedGetMyProfile.mockResolvedValue(mockProfile);
    mockedRegisterFisherman.mockResolvedValue({ id: 'res-new' });
  });

  it('muestra el estado de carga inicialmente', () => {
    mockedGetActiveLeague.mockReturnValue(new Promise(() => {}));
    renderHome();

    expect(screen.getByRole('status')).toHaveTextContent(/Cargando/i);
  });

  it('muestra mensaje de error diferenciado con botón de reintento cuando falla la consulta', async () => {
    const user = userEvent.setup();
    mockedGetActiveLeague.mockRejectedValueOnce(new Error('500 Server Error'));
    mockedGetActiveLeague.mockResolvedValueOnce(mockLeague);

    renderHome();

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/No se pudieron cargar los datos de la portada/i);

    await user.click(screen.getByRole('button', { name: /Reintentar/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Embalse de Tous' })).toBeInTheDocument();
    });
  });

  it('muestra mensaje explícito cuando no hay ninguna liga activa', async () => {
    mockedGetActiveLeague.mockResolvedValue(null);

    renderHome();

    await waitFor(() => {
      expect(screen.getByText(/No hay ninguna liga activa en este momento/i)).toBeInTheDocument();
    });
    expect(screen.queryByRole('link', { name: /Gestionar/i })).not.toBeInTheDocument();
  });

  it('cuando la liga activa no tiene próximas jornadas muestra aviso explícito y mantiene la clasificación y pieza mayor', async () => {
    mockedGetCompetitionsByLeague.mockResolvedValue([
      makeOpenCompetition({ id: 'comp-done', status: 'ResultsValidated' }),
    ]);

    renderHome();

    await waitFor(() => {
      expect(screen.getByText(/No hay próximas jornadas programadas/i)).toBeInTheDocument();
    });

    expect(screen.getByRole('heading', { name: /Clasificación/i })).toBeInTheDocument();
    expect(screen.getAllByText('A. Ferrer').length).toBeGreaterThan(0);
    expect(screen.getByText(/Pieza Mayor del Año/i)).toBeInTheDocument();
    expect(screen.getAllByText('M. Vidal').length).toBeGreaterThan(0);
  });

  it('evita inscripciones duplicadas si no se puede comprobar la inscripción previa', async () => {
    mockedGetMyRegistrations.mockRejectedValueOnce(new Error('offline'));
    renderHome();
    expect(await screen.findByText(/No se pudo comprobar tu inscripción/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Inscribirme/i })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Reintentar/i }));
    expect(await screen.findByRole('button', { name: /Inscribirme/i })).toBeEnabled();
  });

  it('para socio sin inscripción en concurso abierto permite confirmar e inscribirse y oculta controles de administración', async () => {
    const user = userEvent.setup();
    const updatedRegistration: MyCompetitionRegistrationDto = {
      resultId: 'res-new',
      competitionId: 'comp-8',
      competitionName: 'Embalse de Tous',
      competitionNumber: 8,
      leagueId: 'league-2026',
      leagueName: 'Liga Social',
      date: futureIso(10),
      startTime: '07:30:00',
      endTime: '13:30:00',
      venue: 'Embalse de Tous',
      zone: 'Zona A',
      subspecialty: 'AguaDulce',
      category: 'Seniors',
      status: 'RegistrationOpen',
      assignedSpotNumber: null,
      weightInGrams: null,
      biggestCatchWeight: null,
      points: 0,
      ranking: null,
      isValidated: false,
      didAttend: false,
      registrationDate: new Date().toISOString(),
    };

    mockedGetMyRegistrations
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([updatedRegistration]);
    mockedGetCompetitionsByLeague
      .mockResolvedValueOnce([makeOpenCompetition({ participantCount: 24 })])
      .mockResolvedValueOnce([makeOpenCompetition({ participantCount: 25 })]);

    renderHome();

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Tu próximo concurso' })).toBeInTheDocument();
    });

    expect(screen.getByText('Inscripción abierta')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Embalse de Tous' })).toBeInTheDocument();
    // Resumen real de su temporada (3.º en byPoints)
    expect(screen.getByText(/Tu temporada/i)).toBeInTheDocument();
    expect(screen.getByText(/3\.º puesto/i)).toBeInTheDocument();

    // Ningún control administrativo ni histórico de sorteos
    expect(screen.queryByRole('link', { name: /Gestionar concurso/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/Histórico de sorteos/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/plazas ocupadas/i)).not.toBeInTheDocument();

    // Flujo de inscripción real
    await user.click(screen.getByRole('button', { name: /Inscribirme/i }));
    expect(await screen.findByText(/¿Confirmas tu inscripción\?/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Confirmar inscripción/i }));

    await waitFor(() => {
      expect(mockedRegisterFisherman).toHaveBeenCalledWith('comp-8', 30);
    });

    await waitFor(() => {
      expect(screen.getByText('Inscripción confirmada')).toBeInTheDocument();
    });
  });

  it('para socio ya inscrito muestra confirmación, pesquera si existe, enlace a Mi perfil y sin botón de cancelar ni admin', async () => {
    mockedGetMyRegistrations.mockResolvedValue([
      {
        resultId: 'res-1',
        competitionId: 'comp-8',
        competitionName: 'Embalse de Tous',
        competitionNumber: 8,
        leagueId: 'league-2026',
        leagueName: 'Liga Social',
        date: futureIso(10),
        startTime: '07:30:00',
        endTime: '13:30:00',
        venue: 'Embalse de Tous',
        zone: 'Zona A',
        subspecialty: 'AguaDulce',
        category: 'Seniors',
        status: 'RegistrationOpen',
        assignedSpotNumber: 7,
        weightInGrams: null,
        biggestCatchWeight: null,
        points: 0,
        ranking: null,
        isValidated: false,
        didAttend: false,
        registrationDate: '2026-12-05T10:00:00Z',
      },
    ]);

    renderHome();

    await waitFor(() => {
      expect(screen.getByText('Inscripción confirmada')).toBeInTheDocument();
    });

    expect(screen.getByText(/Pesquera #7/i)).toBeInTheDocument();
    const myRegLink = screen.getByRole('link', { name: /Ver mi inscripción/i });
    expect(myRegLink).toHaveAttribute('href', '/profile');

    expect(screen.queryByRole('button', { name: /Inscribirme/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Cancelar inscripción/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Gestionar concurso/i })).not.toBeInTheDocument();
  });

  it('para socio ante aforo completo muestra el motivo y no ofrece inscribirse', async () => {
    mockedGetCompetitionsByLeague.mockResolvedValue([
      makeOpenCompetition({ participantCount: 32, maxSpots: 32, status: 'RegistrationOpen' }),
    ]);

    renderHome();

    await waitFor(() => {
      expect(screen.getByText('Aforo completo')).toBeInTheDocument();
    });

    expect(screen.getByText(/plazas disponibles están cubiertas/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Inscribirme/i })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ver concurso/i })).toHaveAttribute(
      'href',
      '/competitions/comp-8/results',
    );
  });

  it('para socio ante concurso cerrado muestra el motivo y no ofrece inscribirse', async () => {
    mockedGetCompetitionsByLeague.mockResolvedValue([
      makeOpenCompetition({ status: 'Closed' }),
    ]);

    renderHome();

    await waitFor(() => {
      expect(screen.getByText('Inscripción cerrada')).toBeInTheDocument();
    });

    expect(screen.getByText(/El plazo de inscripción está cerrado/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Inscribirme/i })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ver concurso/i })).toHaveAttribute(
      'href',
      '/competitions/comp-8/results',
    );
  });

  it('para administrador muestra plazas ocupadas, capacidad y enlaces de gestión existentes sin histórico inventado', async () => {
    setAdminRole();

    renderHome();

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Resumen del club' })).toBeInTheDocument();
    });

    expect(screen.getByText(/24 de 32/i)).toBeInTheDocument();
    expect(screen.getByText(/Quedan 8 plazas libres/i)).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();

    const manageLink = screen.getByRole('link', { name: /Gestionar concurso/i });
    expect(manageLink).toHaveAttribute('href', '/leagues/league-2026/competitions');

    const resultsLink = screen.getByRole('link', { name: /Ver inscritos y resultados/i });
    expect(resultsLink).toHaveAttribute('href', '/competitions/comp-8/results');

    // Fuera de alcance explícito: sin histórico de sorteos ni selector simulado de rol
    expect(screen.queryByText(/Histórico de sorteos/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Socio$/i })).not.toBeInTheDocument();
  });

  it('alterna clasificación entre Puntos y Peso conservando orden y unidades oficiales y mantiene accesible la Pieza Mayor', async () => {
    const user = userEvent.setup();
    renderHome();

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Clasificación/i })).toBeInTheDocument();
    });

    const ptsBtn = screen.getByRole('button', { name: 'Puntos' });
    const kgBtn = screen.getByRole('button', { name: 'Peso' });

    expect(ptsBtn).toHaveAttribute('aria-pressed', 'true');
    expect(kgBtn).toHaveAttribute('aria-pressed', 'false');

    const list = screen.getByRole('list', { name: /Clasificación/i });
    let items = within(list).getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('A. Ferrer');
    expect(items[0]).toHaveTextContent('148.0 pts');
    expect(items[1]).toHaveTextContent('M. Vidal');

    await user.click(kgBtn);

    expect(kgBtn).toHaveAttribute('aria-pressed', 'true');
    expect(ptsBtn).toHaveAttribute('aria-pressed', 'false');

    items = within(list).getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('M. Vidal');
    expect(items[0]).toHaveTextContent(/24[.,]800\s*kg/);
    expect(items[1]).toHaveTextContent('A. Ferrer');

    // Enlace a clasificación completa (objetivo táctil accesible) y Pieza Mayor accesible
    const fullStandingsLink = screen.getByRole('link', { name: /Ver clasificación completa/i });
    expect(fullStandingsLink).toHaveAttribute('href', '/leagues/league-2026/standings');
    expect(fullStandingsLink).toHaveClass('embalse-text-link');
    expect(screen.getByText(/Pieza Mayor del Año/i)).toBeInTheDocument();
    expect(screen.getByText(/3[.,]420\s*kg/)).toBeInTheDocument();
    expect(screen.getByText(/Embalse de Bellús/i)).toBeInTheDocument();
  });

  it('para socio ante concurso planificado informa que la inscripción aún no está abierta y no ofrece inscribirse', async () => {
    mockedGetCompetitionsByLeague.mockResolvedValue([
      makeOpenCompetition({ status: 'Planned' }),
    ]);

    renderHome();

    await waitFor(() => {
      expect(screen.getByText('Planificado')).toBeInTheDocument();
    });

    expect(screen.getByText(/La inscripción aún no está abierta/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Inscribirme/i })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ver concursos de la liga/i })).toHaveAttribute(
      'href',
      '/leagues/league-2026/competitions',
    );
  });

  it('omite campos opcionales ausentes sin inventar datos ni imprimir valores nulos', async () => {
    mockedGetCompetitionsByLeague.mockResolvedValue([
      makeOpenCompetition({ name: null, zone: null, venue: 'Pantano de Cortes' }),
    ]);
    mockedGetSeasonBiggestCatch.mockResolvedValue(null);
    mockedGetMyProfile.mockResolvedValue(null);

    renderHome();

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Pantano de Cortes' })).toBeInTheDocument();
    });

    expect(screen.getByText(/Sin pieza mayor registrada todavía/i)).toBeInTheDocument();
    expect(screen.queryByText(/\bnull\b/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/\bundefined\b/i)).not.toBeInTheDocument();
  });
});
