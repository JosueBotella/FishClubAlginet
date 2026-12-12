import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { renderWithProviders } from '../../test/renderWithProviders';
import AppLayout from '../AppLayout';
import type { AuthUser, LeagueDto } from '../../types';

const mockLogout = vi.fn();
const mockUseAuth = vi.fn<() => {
  user: AuthUser | null;
  logout: () => void;
  hasRole: (role: string) => boolean;
}>();

vi.mock('../../hooks', () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock('../../api', () => ({
  leaguesApi: {
    getActiveLeague: vi.fn(),
  },
}));

import { leaguesApi } from '../../api';

const mockedGetActiveLeague = leaguesApi.getActiveLeague as ReturnType<typeof vi.fn>;

const activeLeague: LeagueDto = {
  id: 'league-2026',
  name: 'Liga Social 2026',
  year: 2026,
  isActive: true,
  isArchived: false,
  minPoints: 5,
  worstResultsToDiscard: 1,
  competitionsCount: 7,
  lastUpdateUtc: '2026-12-01T00:00:00Z',
};

function renderLayout(initialPath = '/') {
  return renderWithProviders(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<div>Contenido portada</div>} />
          <Route path="/standings" element={<div>Contenido clasificación</div>} />
          <Route path="/profile" element={<div>Contenido perfil</div>} />
        </Route>
        <Route path="/login" element={<div>Pantalla login</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('AppLayout — Cabecera y navegación Embalse (NFR-008)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedGetActiveLeague.mockResolvedValue(activeLeague);
  });

  it('para socio (Fisherman), muestra la marca, la liga activa y oculta secciones de administración', async () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'u-1', email: 'socio@alginet.es', roles: ['Fisherman'] },
      logout: mockLogout,
      hasRole: (role) => role === 'Fisherman',
    });

    renderLayout('/');

    expect(screen.getByText(/FishClub Alginet/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Abrir menú de navegación/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getAllByText('Liga Social 2026').length).toBeGreaterThan(0);
    });

    expect(screen.getByRole('link', { name: 'Inicio' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Clasificación' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Mi perfil' })).toBeInTheDocument();

    // Sin enlaces de administración para socios
    expect(screen.queryByRole('link', { name: 'Usuarios' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Socios · Pescadores' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Ligas' })).not.toBeInTheDocument();
  });

  it('para administrador (Admin), muestra todas las secciones de navegación permitidas', async () => {
    mockUseAuth.mockReturnValue({
      user: { id: 'u-admin', email: 'admin@alginet.es', roles: ['Admin'] },
      logout: mockLogout,
      hasRole: (role) => role === 'Admin',
    });

    renderLayout('/');

    await waitFor(() => {
      expect(screen.getAllByText('Liga Social 2026').length).toBeGreaterThan(0);
    });

    expect(screen.getByRole('link', { name: 'Inicio' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Clasificación' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Usuarios' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Socios · Pescadores' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ligas' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Mi perfil' })).toBeInTheDocument();
  });

  it('permite cerrar sesión desde el control accesible de la cabecera', async () => {
    const user = userEvent.setup();
    mockUseAuth.mockReturnValue({
      user: { id: 'u-1', email: 'socio@alginet.es', roles: ['Fisherman'] },
      logout: mockLogout,
      hasRole: (role) => role === 'Fisherman',
    });

    renderLayout('/');

    const logoutButtons = screen.getAllByRole('button', { name: /Cerrar sesión/i });
    await user.click(logoutButtons[0]);

    expect(mockLogout).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Pantalla login')).toBeInTheDocument();
  });

  it('no falla si no existe liga activa o si la consulta devuelve error', async () => {
    mockedGetActiveLeague.mockRejectedValue(new Error('Network error'));
    mockUseAuth.mockReturnValue({
      user: { id: 'u-1', email: 'socio@alginet.es', roles: ['Fisherman'] },
      logout: mockLogout,
      hasRole: (role) => role === 'Fisherman',
    });

    renderLayout('/');

    await waitFor(() => {
      expect(screen.getByText('Contenido portada')).toBeInTheDocument();
    });
    expect(screen.queryByText('Liga Social 2026')).not.toBeInTheDocument();
  });
});
