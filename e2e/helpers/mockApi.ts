/// <reference types="node" />
import type { Page, Route } from '@playwright/test';

const CHARACTER_NAMES = [
  'Rick Sanchez',
  'Morty Smith',
  'Summer Smith',
  'Beth Smith',
  'Jerry Smith',
];

const characters = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1,
  name: CHARACTER_NAMES[i] ?? `Character ${i + 1}`,
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Earth', url: '' },
  location: { name: 'Earth', url: '' },
  image: `https://rickandmortyapi.com/api/character/avatar/${i + 1}.jpeg`,
  episode: [],
  url: '',
  created: '',
}));

const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
);

function isImageRequest(pathname: string): boolean {
  return pathname.endsWith('.jpeg') || pathname.endsWith('.png');
}

async function fulfillDetails(id: number, route: Route) {
  const character = characters.find((c) => c.id === id);
  if (!character) {
    await route.fulfill({ status: 404, body: '' });
    return;
  }
  await route.fulfill({ status: 200, json: character });
}

async function fulfillList(url: URL, route: Route) {
  const pageParam = Number(url.searchParams.get('page') ?? '1');
  const nameParam = (url.searchParams.get('name') ?? '').toLowerCase();

  const filtered = nameParam
    ? characters.filter((c) => c.name.toLowerCase().includes(nameParam))
    : characters;

  if (filtered.length === 0) {
    await route.fulfill({ status: 404, body: '' });
    return;
  }

  const perPage = 5;
  const start = (pageParam - 1) * perPage;
  const pages = Math.ceil(filtered.length / perPage);

  await route.fulfill({
    status: 200,
    json: {
      info: {
        count: filtered.length,
        pages,
        next: pageParam < pages ? 'next' : null,
        prev: pageParam > 1 ? 'prev' : null,
      },
      results: filtered.slice(start, start + perPage),
    },
  });
}

export async function mockRickAndMortyApi(page: Page) {
  await page.route('https://rickandmortyapi.com/api/character/**', async (route) => {
    const url = new URL(route.request().url());

    if (isImageRequest(url.pathname)) {
      await route.fulfill({ status: 200, contentType: 'image/png', body: TINY_PNG });
      return;
    }

    const detailMatch = url.pathname.match(/^\/api\/character\/(\d+)$/u);
    if (detailMatch) {
      await fulfillDetails(Number(detailMatch[1]), route);
      return;
    }

    await fulfillList(url, route);
  });
}
