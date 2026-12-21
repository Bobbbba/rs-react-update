import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import App from './App';

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works.
// Replace / expand with real behavior tests as you build the app (see TASK.md, Feature 8).
describe('App routing', () => {
  it('renders the main layout heading and catalog route', () => {
    render(
      <MemoryRouter initialEntries={['/?page=1']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: /character catalog/iu })).toBeInTheDocument();
    expect(screen.getByText(/character list will be loaded here/iu)).toBeInTheDocument();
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
