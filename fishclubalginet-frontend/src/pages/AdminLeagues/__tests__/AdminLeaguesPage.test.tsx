import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { renderWithProviders } from '../../../test/renderWithProviders';
import AdminLeaguesPage from '../AdminLeaguesPage';
import type { LeagueDto } from '../../../types';

vi.mock('../../../api/leaguesApi', () => ({
  getLeagues: vi.fn(),
  activateLeague: vi.fn(),
  archiveLeague: vi.fn(),
  createLeague: vi.fn(),
  updateLeague: vi.fn(),
}));

import { getLeagues } from '../../../api/leaguesApi';

const mockedGetLeagues = getLeagues as ReturnType<typeof vi.fn>;

const sampleLeagues: LeagueDto[] = [
  {
    id: 'league-2026',
    name: 'Liga Social 2026',
    year: 2026,
    isActive: true,
    isArchived: false,
    minPoints: 5,
    worstResultsToDiscard: 1,
    competitionsCount: 7,
    lastUpdateUtc: '2026-12-01T00:00:00Z',
  },
  {
    id: 'league-2027',
    name: 'Liga Social 2027',
    year: 2027,
    isActive: false,
    isArchived: false,
    minPoints: 5,
    worstResultsToDiscard: 2,
    competitionsCount: 0,
    lastUpdateUtc: '2026-12-01T00:00:00Z',
  },
];

describe('AdminLeaguesPage — Estilo Embalse y accesibilidad (NFR-008.7)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedGetLeagues.mockResolvedValue({
      items: sampleLeagues,
      totalCount: sampleLeagues.length,
      skip: 0,
      take: 15,
    });
  });

  it('muestra la cabecera, el listado responsive y botones accesibles para todas las acciones', async () => {
    renderWithProviders(
      <MemoryRouter>
        <AdminLeaguesPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /Gestión de ligas/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Crear liga/i })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Liga Social 2026')).toBeInTheDocument();
    });

    expect(screen.getByText('Liga Social 2027')).toBeInTheDocument();
    expect(screen.getByText('Activa')).toBeInTheDocument();
    expect(screen.getByText('Inactiva')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Ver concursos' })).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: 'Clasificación' })).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: 'Editar' })).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Activar liga' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Archivar' })).toHaveLength(2);
  });
});
