import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '../../../test/renderWithProviders';
import AdminUsersPage from '../AdminUsersPage';
import type { UserDto } from '../../../types';

vi.mock('../../../hooks', () => ({
  useAuth: () => ({
    user: { id: 'u-admin', email: 'admin@alginet.es', roles: ['Admin'] },
    hasRole: (role: string) => role === 'Admin',
  }),
}));

vi.mock('../../../api/usersApi', () => ({
  getUsers: vi.fn(),
  blockUser: vi.fn(),
  unblockUser: vi.fn(),
  createUser: vi.fn(),
  assignRole: vi.fn(),
  removeRole: vi.fn(),
}));

import { getUsers } from '../../../api/usersApi';

const mockedGetUsers = getUsers as ReturnType<typeof vi.fn>;

const sampleUsers: UserDto[] = [
  { id: 'u-admin', email: 'admin@alginet.es', isLockedOut: false, roles: ['Admin'] },
  { id: 'u-socio', email: 'socio@alginet.es', isLockedOut: false, roles: ['Fisherman'] },
  { id: 'u-blocked', email: 'bloqueado@alginet.es', isLockedOut: true, roles: ['Fisherman'] },
];

describe('AdminUsersPage — Estilo Embalse y accesibilidad (NFR-008.6)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedGetUsers.mockResolvedValue({
      items: sampleUsers,
      totalCount: sampleUsers.length,
      skip: 0,
      take: 15,
    });
  });

  it('muestra la cabecera Embalse, los usuarios y etiquetas accesibles en todas las acciones', async () => {
    renderWithProviders(<AdminUsersPage />);

    expect(screen.getByRole('heading', { name: 'Gestión de usuarios' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Crear usuario/i })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('socio@alginet.es')).toBeInTheDocument();
    });

    expect(screen.getByText('(tú)')).toBeInTheDocument();
    expect(screen.getByText('bloqueado@alginet.es')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Editar roles' })).toHaveLength(3);
    expect(screen.getAllByRole('button', { name: 'Bloquear' })).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Desbloquear' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Limpiar filtro' })).toBeInTheDocument();
  });
});
