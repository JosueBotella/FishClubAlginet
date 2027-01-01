import { expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { getFishermen } from '../../../api/fishermenApi';
import AdminFishermenPage from '../AdminFishermenPage';

vi.mock('../../../api/fishermenApi', () => ({
  getFishermen: vi.fn(async (_skip, _take, _search, deleted) => ({
    totalCount: 1,
    items: [{ id: 1, firstName: 'Ana', lastName: deleted ? 'Soler' : 'Ferrer',
      isDeleted: deleted, dateOfBirth: '1980-01-15', documentType: 1 }],
  })),
}));

it('separa socios de alta y bajas, con recuento y acciones correspondientes', async () => {
  const user = userEvent.setup();
  renderWithProviders(<AdminFishermenPage />);
  expect(await screen.findByText('Ferrer, Ana')).toBeInTheDocument();
  expect(screen.getByText('1 socio de alta')).toBeInTheDocument();
  expect(getFishermen).toHaveBeenLastCalledWith(0, 15, undefined, false);
  expect(screen.getByRole('button', { name: 'Editar socio' })).toBeVisible();
  await user.click(screen.getByLabelText('Mostrar bajas'));
  expect(await screen.findByText('Soler, Ana')).toBeInTheDocument();
  expect(screen.getByText('1 socio de baja')).toBeInTheDocument();
  expect(getFishermen).toHaveBeenLastCalledWith(0, 15, undefined, true);
  expect(screen.getByRole('button', { name: 'Restaurar socio' })).toBeVisible();
  expect(screen.queryByText('Ferrer, Ana')).not.toBeInTheDocument();
});

vi.mock('../../../api/apiClient', () => ({
  apiClient: { get: vi.fn(async () => ({ data: { current: {}, history: [] } })), post: vi.fn(async () => ({ data: [] })) },
}));

it('ofrece historial separado por ficha y permite guardar sin justificante', async () => {
  renderWithProviders(<AdminFishermenPage />);
  await userEvent.click(await screen.findByRole('button', { name: 'Editar socio' }));
  await userEvent.click(await screen.findByRole('tab', { name: 'Licencias' }));
  expect(await screen.findByText('Sin renovaciones registradas.')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Guardar renovación' })).toBeVisible();
});
