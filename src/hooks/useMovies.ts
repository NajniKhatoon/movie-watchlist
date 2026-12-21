import { useCallback, useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { deleteMovie, getMovie, getMovies } from '../services/movieService';
import type { Movie } from '../types/movie';

export function messageOf(error: unknown): string {
  if (error instanceof TypeError) return 'Network problem. Check your connection and try again.';
  return error instanceof Error ? error.message : 'Something went wrong. Try again.';
}

export function useMovies() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setMovies(await getMovies());
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const user = useAuthStore((s) => s.session?.user.username);
  const remove = useCallback(async (id: number) => {
    await deleteMovie(id, user);
    setMovies((prev) => prev.filter((m) => m.id !== id));
  }, [user]);

  return { movies, loading, error, reload: load, remove };
}

export function useMovie(id: number) {
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setMovie(await getMovie(id));
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  return { movie, loading, error, reload: load };
}
