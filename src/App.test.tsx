import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import App from './App';

function renderApp(initialEntry = '/?page=1') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <App />
    </MemoryRouter>,
  );
}

describe('App routing', () => {
  it('редиректит на ?page=1 и показывает каталог', async () => {
    renderApp('/');
    expect(screen.getByRole('heading', { name: /character catalog/iu })).toBeInTheDocument();
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(screen.getByText('Page: 1')).toBeInTheDocument();
  });

  it('показывает About и 404', () => {
    const { unmount } = renderApp('/about');
    expect(screen.getByRole('heading', { name: /about/iu })).toBeInTheDocument();
    unmount();

    renderApp('/unknown-route');
    expect(screen.getByRole('heading', { name: /404/iu })).toBeInTheDocument();
  });
});

describe('App pagination', () => {
  it('переключает страницы кнопками Prev/Next', async () => {
    const user = userEvent.setup();
    renderApp('/?page=1');
    expect(await screen.findByText('Page: 1')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByText('Page: 2')).toBeInTheDocument();
    expect(await screen.findByText('Character 6')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Prev' }));
    expect(await screen.findByText('Page: 1')).toBeInTheDocument();
  });
});

describe('App search', () => {
  it('фильтрует персонажей и сбрасывает страницу на 1', async () => {
    const user = userEvent.setup();
    renderApp('/?page=2');
    expect(await screen.findByText('Page: 2')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/search characters/iu), 'rick');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(screen.queryByText('Page: 2')).not.toBeInTheDocument();
  });

  it('показывает пустое состояние, если ничего не найдено', async () => {
    const user = userEvent.setup();
    renderApp('/?page=1');

    await user.type(screen.getByLabelText(/search characters/iu), 'Unknown');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByText(/no characters found/iu)).toBeInTheDocument();
  });
});

describe('App master-detail', () => {
  it('открывает детали по клику и закрывает по Close', async () => {
    const user = userEvent.setup();
    renderApp('/?page=1');

    await user.click(await screen.findByRole('link', { name: 'Rick Sanchez' }));
    expect(await screen.findByText(/status:/iu)).toHaveTextContent(/alive/iu);

    await user.click(screen.getByRole('link', { name: /close/iu }));
    expect(await screen.findByText('Character 2')).toBeInTheDocument();
  });
});
