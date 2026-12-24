import { Link, Outlet } from 'react-router';

export function Layout() {
  return (
    <div>
      <header>
        <h1>Character Catalog</h1>
        <nav aria-label="Main navigation">
          <Link to="/?page=1">Catalog</Link> <Link to="/about">About</Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
