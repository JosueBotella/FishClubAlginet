import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { renderWithProviders } from '../../../test/renderWithProviders';
import LoginPage from '../LoginPage';

const mockLogin = vi.fn();

vi.mock('../../../hooks', () => ({
  useAuth: () => ({
    login: mockLogin,
    logout: vi.fn(),
    hasRole: () => false,
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false,
  }),
}));

vi.mock('../../../api', () => ({
  authApi: {
    login: vi.fn(),
  },
}));

import { authApi } from '../../../api';

const mockedApiLogin = authApi.login as ReturnType<typeof vi.fn>;

function renderLogin(initialEntry = '/login') {
  return renderWithProviders(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<div>Portada destino</div>} />
        <Route path="/standings" element={<div>Clasificación destino</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('LoginPage — Estilo Embalse (NFR-008)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('muestra la identidad FishClub Alginet, el formulario de acceso y ninguna acción no autorizada', () => {
    renderLogin();

    expect(screen.getByText(/FishClub Alginet/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Contraseña/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Iniciar sesión/i })).toBeInTheDocument();

    // No inventar flujos de registro público ni recuperación de contraseña
    expect(screen.queryByText(/Registrarse/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Olvidé/i)).not.toBeInTheDocument();
  });

  it('muestra errores de validación textuales si se envía vacío', async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.click(screen.getByRole('button', { name: /Iniciar sesión/i }));

    expect(screen.getByText('Email es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('Contraseña es obligatoria')).toBeInTheDocument();
    expect(mockedApiLogin).not.toHaveBeenCalled();
  });

  it('inicia sesión y redirige a returnUrl cuando existe', async () => {
    const user = userEvent.setup();
    mockedApiLogin.mockResolvedValue({ data: { token: 'jwt-token-123' } });

    renderLogin('/login?returnUrl=%2Fstandings');

    await user.type(screen.getByLabelText(/Email/i), 'socio@alginet.es');
    await user.type(screen.getByLabelText(/Contraseña/i), 'secreto123');
    await user.click(screen.getByRole('button', { name: /Iniciar sesión/i }));

    await waitFor(() => {
      expect(mockedApiLogin).toHaveBeenCalledWith({
        userName: 'socio@alginet.es',
        password: 'secreto123',
      });
    });

    expect(mockLogin).toHaveBeenCalledWith('jwt-token-123');
    expect(screen.getByText('Clasificación destino')).toBeInTheDocument();
  });

  it('muestra alerta accesible de credenciales inválidas cuando la API devuelve respuesta de error', async () => {
    const user = userEvent.setup();
    mockedApiLogin.mockRejectedValue({ response: { status: 401 } });

    renderLogin();

    await user.type(screen.getByLabelText(/Email/i), 'socio@alginet.es');
    await user.type(screen.getByLabelText(/Contraseña/i), 'mal');
    await user.click(screen.getByRole('button', { name: /Iniciar sesión/i }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Credenciales inválidas.');
  });

  it('muestra alerta accesible de error de conexión cuando falla la red', async () => {
    const user = userEvent.setup();
    mockedApiLogin.mockRejectedValue(new Error('Network Error'));

    renderLogin();

    await user.type(screen.getByLabelText(/Email/i), 'socio@alginet.es');
    await user.type(screen.getByLabelText(/Contraseña/i), 'secreto123');
    await user.click(screen.getByRole('button', { name: /Iniciar sesión/i }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Error de conexión. Inténtalo de nuevo.');
  });
});

import { apiClient } from '../../../api/apiClient';
vi.mock('../../../api/apiClient', () => ({
  apiClient: { get: vi.fn(async () => ({ data: { enabled: true } })), post: vi.fn() },
}));

it('solo canjea el enlace cuando el socio confirma', async () => {
  const token = 'A'.repeat(64);
  vi.mocked(apiClient.post).mockResolvedValueOnce({ data: { token: 'sesion' } });
  renderLogin('/login#access=' + token);
  const confirm = await screen.findByRole('button', { name: 'Confirmar acceso' });
  expect(apiClient.post).not.toHaveBeenCalled();
  await userEvent.click(confirm);
  expect(apiClient.post).toHaveBeenCalledWith('/api/account/access/confirm', { token });
  expect(mockLogin).toHaveBeenCalledWith('sesion');
});
