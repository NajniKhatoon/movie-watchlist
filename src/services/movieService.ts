import { logActivity } from './activityLog';
import { readRenames } from './categories';
import type { Movie, MovieInput } from '../types/movie';

// The JSON path lives in exactly one place.
const DATA_URL = `${import.meta.env.BASE_URL}data/movies.json`;
const LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 400;

/**
 * Acts as the "server": the JSON file is fetched once, then all create,
 * update and delete operations change this in-memory copy.
 * A page refresh loads the original JSON again.
 */
let store: Movie[] | null = null;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const CUSTOM_KEY = 'reel-list.films';

function readCustom(): Movie[] {
  try {
    return JSON.parse(localStorage.getItem(CUSTOM_KEY) ?? '[]') as Movie[];
  } catch {
    return [];
  }
}

/** Films people add are kept in this browser; the starter films are not. */
function saveCustom(list: Movie[]) {
  try {
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(list.filter((m) => m.addedBy)));
  } catch {
    // Storage unavailable: added films last until the page closes.
  }
}

const withRenames = (list: Movie[]) => {
  const renames = readRenames();
  return list.map((m) => (renames[m.genre] ? { ...m, genre: renames[m.genre] } : m));
};

/** Call after a category is renamed so films already on screen pick up the new name. */
export function applyGenreRenames(): void {
  if (!store) return;
  store = withRenames(store);
  saveCustom(store);
}

async function load(): Promise<Movie[]> {
  if (store) return store;
  const response = await fetch(DATA_URL);
  if (!response.ok) {
    throw new Error(`Could not load movies (HTTP ${response.status}).`);
  }
  store = withRenames([...((await response.json()) as Movie[]), ...readCustom()]);
  return store;
}

export async function getMovies(): Promise<Movie[]> {
  await wait(LATENCY_MS);
  return [...(await load())];
}

export async function getMovie(id: number): Promise<Movie> {
  await wait(LATENCY_MS);
  const movie = (await load()).find((m) => m.id === id);
  if (!movie) throw new Error('That movie could not be found.');
  return { ...movie };
}

export async function createMovie(input: MovieInput, addedBy?: string): Promise<Movie> {
  await wait(LATENCY_MS);
  const list = await load();
  const id = Math.max(0, ...list.map((m) => m.id)) + 1;
  const movie: Movie = { ...input, id, ...(addedBy ? { addedBy } : {}) };
  store = [...list, movie];
  saveCustom(store);
  logActivity(addedBy ?? 'admin', 'added film', `${input.title} (${input.year})`);
  return movie;
}

export async function updateMovie(id: number, input: MovieInput, actor = 'admin'): Promise<Movie> {
  await wait(LATENCY_MS);
  const list = await load();
  if (!list.some((m) => m.id === id)) throw new Error('That movie could not be found.');
  const old = list.find((m) => m.id === id)!;
  // Keep poster, synopsis and cast unless the film itself changed.
  const sameFilm = old.title === input.title && old.year === input.year;
  const updated: Movie = { ...(sameFilm ? old : { addedBy: old.addedBy }), ...input, id };
  store = list.map((m) => (m.id === id ? updated : m));
  saveCustom(store);
  logActivity(actor, 'edited film', `${updated.title} (${updated.year})`);
  return updated;
}

export async function deleteMovie(id: number, actor = 'admin'): Promise<void> {
  await wait(LATENCY_MS);
  const list = await load();
  if (!list.some((m) => m.id === id)) throw new Error('That movie could not be found.');
  const gone = list.find((m) => m.id === id)!;
  store = list.filter((m) => m.id !== id);
  saveCustom(store);
  logActivity(actor, 'deleted film', `${gone.title} (${gone.year})`);
}

/** Clears the in-memory copy. Used by tests. */
export function resetMovieStore(): void {
  store = null;
}
