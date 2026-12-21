import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <section aria-labelledby="not-found-heading">
      <h2 id="not-found-heading">404 - Page not found</h2>
      <p>Такой страницы не существует.</p>
      <Link to="/?page=1">Return to catalog</Link>
    </section>
  );
}
