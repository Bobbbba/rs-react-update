import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App routing', () => {
  it('renders the main layout heading and catalog route', async () => {
    render(
      <MemoryRouter initialEntries={['/?page=1']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /character catalog/iu })).toBeInTheDocument();

    // Ждём загрузку списка через MSW
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
  });

  it('renders About page on /about', () => {
    render(
      <MemoryRouter initialEntries={['/about']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: /about/iu })).toBeInTheDocument();
  });

  it('renders 404 page on unknown route', () => {
    render(
      <MemoryRouter initialEntries={['/unknown-route']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: /404/iu })).toBeInTheDocument();
  });
});
