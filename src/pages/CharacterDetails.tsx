import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { fetchCharacterById } from '../api/rickAndMortyApi';
import type { Character } from '../api/rickAndMortyApi';

interface CharacterDetailsCardProps {
  character: Character;
  closeUrl: string;
}

function CharacterDetailsCard({ character, closeUrl }: CharacterDetailsCardProps) {
  return (
    <>
      <div className="character-details__media">
        <img src={character.image} alt={character.name} className="character-details__image" />
        <Link to={closeUrl} className="character-details__close">
          Close
        </Link>
      </div>
      <div className="character-details__body">
        <h2 className="character-details__name">{character.name}</h2>
        <p className="character-details__row">
          Status: <strong>{character.status}</strong>
        </p>
        <p className="character-details__row">
          Species: <strong>{character.species}</strong>
        </p>
        <p className="character-details__row">
          Gender: <strong>{character.gender}</strong>
        </p>
      </div>
    </>
  );
}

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
      .then((data) => {
        if (controller.signal.aborted) return;
        setCharacter(data);
      })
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
    <aside className="character-details" aria-label="Character details">
      {isLoading && <p className="character-details__status">Loading details...</p>}
      {error && (
        <p role="alert" className="character-details__status">
          {error}
        </p>
      )}
      {character && <CharacterDetailsCard character={character} closeUrl={closeUrl} />}
    </aside>
  );
}
