import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { CharacterDetails } from './CharacterDetails';

function renderDetails(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/character/:id" element={<CharacterDetails />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('CharacterDetails', () => {
  it('загружает и отображает детали персонажа', async () => {
    renderDetails('/character/1?page=2&search=rick');
    expect(screen.getByText(/loading details/iu)).toBeInTheDocument();

    expect(await screen.findByRole('heading', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(screen.getByText(/status:/iu)).toHaveTextContent(/alive/iu);
    expect(screen.getByRole('img', { name: 'Rick Sanchez' })).toBeInTheDocument();

    const closeLink = screen.getByRole('link', { name: /close/iu });
    expect(closeLink).toHaveAttribute('href', '/?page=2&search=rick');
  });

  it('показывает ошибку для несуществующего персонажа', async () => {
    renderDetails('/character/999');
    expect(await screen.findByRole('alert')).toHaveTextContent(/failed to load character/iu);
  });
});
