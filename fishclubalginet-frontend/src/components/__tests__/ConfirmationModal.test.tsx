import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../test/renderWithProviders';
import ConfirmationModal from '../ConfirmationModal';

describe('ConfirmationModal — Diálogo Embalse (NFR-008.12)', () => {
  it('muestra título, descripción y dispara confirmación o cancelación', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    renderWithProviders(
      <ConfirmationModal
        opened={true}
        title="Archivar liga"
        description="¿Seguro que quieres archivar esta temporada?"
        confirmLabel="Archivar"
        cancelLabel="Volver"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );

    expect(screen.getByText('Archivar liga')).toBeInTheDocument();
    expect(screen.getByText('¿Seguro que quieres archivar esta temporada?')).toBeInTheDocument();

    const cancelBtn = screen.getByRole('button', { name: 'Volver' });
    const confirmBtn = screen.getByRole('button', { name: 'Archivar' });
    expect(cancelBtn).toHaveClass('embalse-secondary-btn');

    await user.click(cancelBtn);
    expect(onCancel).toHaveBeenCalledTimes(1);

    await user.click(confirmBtn);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
