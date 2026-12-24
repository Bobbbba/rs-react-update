import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '../mocks/server';
import { fetchCharacterById, fetchCharacters } from './rickAndMortyApi';

describe('rickAndMortyApi — список', () => {
  it('возвращает персонажей и info при успешном запросе', async () => {
    const data = await fetchCharacters(1, '');
    expect(data.results).toHaveLength(5);
    expect(data.info.pages).toBe(4);
    expect(data.results[0].name).toBe('Rick Sanchez');
  });

  it('возвращает пустой список при 404 от API', async () => {
    const data = await fetchCharacters(1, 'Unknown');
    expect(data.results).toEqual([]);
    expect(data.info.count).toBe(0);
  });

  it('бросает ошибку при статусе 500', async () => {
    server.use(
      http.get(
        'https://rickandmortyapi.com/api/character/',
        () => new HttpResponse(null, { status: 500 }),
      ),
    );
    await expect(fetchCharacters(1, '')).rejects.toThrow(/Failed to load characters/iu);
  });
});

describe('rickAndMortyApi — детали', () => {
  it('возвращает персонажа по id', async () => {
    const char = await fetchCharacterById('1');
    expect(char.name).toBe('Rick Sanchez');
  });

  it('бросает ошибку, если персонаж не найден', async () => {
    await expect(fetchCharacterById('999')).rejects.toThrow(/Failed to load character/iu);
  });
});
