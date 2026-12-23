export interface CharacterInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

export interface Character {
  id: number;
  name: string;
  status: string;
  species: string;
  type: string;
  gender: string;
  origin: { name: string; url: string };
  location: { name: string; url: string };
  image: string;
  episode: string[];
  url: string;
  created: string;
}

export interface CharacterListResponse {
  info: CharacterInfo;
  results: Character[];
}

const BASE_URL = 'https://rickandmortyapi.com/api';

export async function fetchCharacters(
  page: number,
  search: string,
  signal?: AbortSignal,
): Promise<CharacterListResponse> {
  const params = new URLSearchParams({ page: String(page) });
  if (search.trim()) params.set('name', search.trim());

  const res = await fetch(`${BASE_URL}/character/?${params.toString()}`, {
    signal,
  });
  if (res.status === 404) {
    return {
      info: { count: 0, pages: 0, next: null, prev: null },
      results: [],
    };
  }
  if (!res.ok) throw new Error(`Failed to load characters: ${res.status}`);
  return res.json() as Promise<CharacterListResponse>;
}

export async function fetchCharacterById(id: string, signal?: AbortSignal): Promise<Character> {
  const res = await fetch(`${BASE_URL}/character/${id}`, { signal });
  if (!res.ok) throw new Error(`Failed to load character ${id}: ${res.status}`);
  return res.json() as Promise<Character>;
}
