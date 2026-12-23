import { useEffect, useState } from 'react';
import { Link, Navigate, useOutlet, useLocation, useSearchParams } from 'react-router';
import { fetchCharacters } from '../api/rickAndMortyApi';
import type { Character, CharacterInfo } from '../api/rickAndMortyApi';
import { SearchForm } from './SearchForm';
import './CatalogPage.css';

interface CharacterListContentProps {
  page: number;
  search: string;
  onPageChange: (page: number) => void;
}

function CharacterList({
  characters,
  page,
  search,
}: {
  characters: Character[];
  page: number;
  search: string;
}) {
  if (characters.length === 0) {
    return <p className="catalog-status">No characters found.</p>;
  }

  return (
    <ul className="character-grid">
      {characters.map((char) => {
        const params = new URLSearchParams({ page: String(page) });
        if (search) params.set('search', search);

        return (
          <li key={char.id} className="character-card">
            <Link
              to={`/character/${char.id}?${params.toString()}`}
              className="character-card__link"
            >
              <img src={char.image} alt="" className="character-card__image" loading="lazy" />
              <h3 className="character-card__name">{char.name}</h3>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Pagination({
  page,
  pages,
  onPageChange,
}: {
  page: number;
  pages: number;
  onPageChange: (page: number) => void;
}) {
  if (pages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="catalog-pagination">
      <button
        type="button"
        className="catalog-pagination__btn"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Prev
      </button>
      <span>Page: {page}</span>
      <button
        type="button"
        className="catalog-pagination__btn"
        disabled={page >= pages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </nav>
  );
}

function CharacterListContent({ page, search, onPageChange }: CharacterListContentProps) {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [info, setInfo] = useState<CharacterInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchCharacters(page, search, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setCharacters(data.results);
        setInfo(data.info);
      })
      .catch((e: unknown) => {
        if (controller.signal.aborted) return;
        setError(e instanceof Error ? e.message : 'Failed to load characters');
        setCharacters([]);
        setInfo(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [page, search]);

  if (isLoading) return <p className="catalog-status">Loading characters...</p>;
  if (error)
    return (
      <p role="alert" className="catalog-status">
        {error}
      </p>
    );

  return (
    <>
      {info && <Pagination page={page} pages={info.pages} onPageChange={onPageChange} />}
      <CharacterList characters={characters} page={page} search={search} />
    </>
  );
}

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const outlet = useOutlet();

  if (!searchParams.has('page')) {
    const next = new URLSearchParams(searchParams);
    next.set('page', '1');
    return <Navigate to={{ pathname: location.pathname, search: `?${next.toString()}` }} replace />;
  }

  const page = Number(searchParams.get('page') ?? '1');
  const search = searchParams.get('search') ?? '';

  const handleSearch = (value: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', '1');
    if (value) next.set('search', value);
    else next.delete('search');
    setSearchParams(next);
  };

  const handlePageChange = (newPage: number) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(newPage));
    setSearchParams(next);
  };

  return (
    <div className="catalog-page">
      <div className="catalog-search">
        <SearchForm search={search} onSubmit={handleSearch} />
      </div>

      <div className={`catalog-layout${outlet ? ' catalog-layout--with-details' : ''}`}>
        <div className="catalog-list">
          <CharacterListContent
            key={`${page}:${search}`}
            page={page}
            search={search}
            onPageChange={handlePageChange}
          />
        </div>
        {outlet}
      </div>
    </div>
  );
}
