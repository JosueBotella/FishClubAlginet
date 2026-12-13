import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { renderWithProviders } from '../../../test/renderWithProviders';
import NotFoundPage from '../NotFoundPage';

describe('NotFoundPage — Estilo Embalse (NFR-008)', () => {
  it('muestra el mensaje con ortografía correcta y vuelve a la portada', async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <MemoryRouter initialEntries={['/ruta-inexistente']}>
        <Routes>
          <Route path="/" element={<div>Portada del club</div>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument();
    const backBtn = screen.getByRole('button', { name: /Volver al inicio/i });
    expect(backBtn).toHaveClass('embalse-cta');

    await user.click(backBtn);
    expect(screen.getByText('Portada del club')).toBeInTheDocument();
  });
});
