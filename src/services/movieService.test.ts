import { afterEach, beforeEach, vi } from 'vitest';
import { createMovie, deleteMovie, getMovies, resetMovieStore, updateMovie } from './movieService';
import type { Movie } from '../types/movie';

const sample: Movie[] = [
  { id: 1, title: 'A', year: 2000, genre: 'Drama', director: '', runtimeMinutes: 90, status: 'to-watch', rating: null, notes: '', color: '#000000' },
  { id: 2, title: 'B', year: 2001, genre: 'Drama', director: '', runtimeMinutes: 95, status: 'watched', rating: 8, notes: '', color: '#000000' },
];

beforeEach(() => {
  resetMovieStore();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => sample }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('movieService', () => {
  it('loads movies from the JSON file', async () => {
    const movies = await getMovies();
    expect(movies).toHaveLength(2);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('creates a movie with the next id, then updates and deletes it', async () => {
    const { id, ...input } = sample[0];
    const created = await createMovie({ ...input, title: 'New' });
    expect(created.id).toBe(3);

    await updateMovie(3, { ...input, title: 'Renamed' });
    expect((await getMovies()).find((m) => m.id === 3)?.title).toBe('Renamed');

    await deleteMovie(3);
    expect(await getMovies()).toHaveLength(2);
    expect(id).toBe(1);
  });

  it('throws a friendly error when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => [] }));
    await expect(getMovies()).rejects.toThrow(/HTTP 404/);
  });
});
