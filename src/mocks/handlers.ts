import { http, HttpResponse } from 'msw/http';
import type { Character, CharacterListResponse } from '../api/rickAndMortyApi';

const mockCharacters: Character[] = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1,
  name: i === 0 ? 'Rick Sanchez' : `Character ${i + 1}`,
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Earth', url: '' },
  location: { name: 'Earth', url: '' },
  image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
  episode: [],
  url: '',
  created: '',
}));

export const handlers = [
  http.get('https://rickandmortyapi.com/api/character/', ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? '1');
    const name = (url.searchParams.get('name') ?? '').toLowerCase();

    let filtered = mockCharacters;
    if (name) {
      filtered = mockCharacters.filter((c) => c.name.toLowerCase().includes(name));
      if (filtered.length === 0) {
        return new HttpResponse(null, { status: 404 });
      }
    }

    const perPage = 5;
    const start = (page - 1) * perPage;
    const pageItems = filtered.slice(start, start + perPage);
    const totalPages = Math.ceil(filtered.length / perPage);

    const response: CharacterListResponse = {
      info: {
        count: filtered.length,
        pages: totalPages,
        next: page < totalPages ? `next-${page + 1}` : null,
        prev: page > 1 ? `prev-${page - 1}` : null,
      },
      results: pageItems,
    };

    return HttpResponse.json(response);
  }),

  http.get('https://rickandmortyapi.com/api/character/:id', ({ params }) => {
    const char = mockCharacters.find((c) => c.id === Number(params.id));
    if (!char) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json(char);
  }),
];
