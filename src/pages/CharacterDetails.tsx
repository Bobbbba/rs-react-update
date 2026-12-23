import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { fetchCharacterById } from '../api/rickAndMortyApi';
import type { Character } from '../api/rickAndMortyApi';

export function CharacterDetails() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const page = searchParams.get('page') ?? '1';
  const search = searchParams.get('search') ?? '';

  const [character, setCharacter] = useState<Character | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();

    fetchCharacterById(id, controller.signal)
      .then((data) => setCharacter(data))
      .catch((e: unknown) => {
        if (controller.signal.aborted) return;
        setError(e instanceof Error ? e.message : 'Failed to load character');
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [id]);
  const closeParams = new URLSearchParams({ page });
  if (search) closeParams.set('search', search);
  const closeUrl = `/?${closeParams.toString()}`;

  return (
    <aside aria-label="Character details">
      <Link to={closeUrl}>Close</Link>
      {isLoading && <p>Loading details...</p>}
      {error && <p role="alert">{error}</p>}
      {character && (
        <div>
          <h2>{character.name}</h2>
          <img src={character.image} alt={character.name} width={120} />
          <p>Status: {character.status}</p>
          <p>Species: {character.species}</p>
        </div>
      )}
    </aside>
  );
}
