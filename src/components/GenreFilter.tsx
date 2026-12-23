import { useCategories } from '../hooks/useCategories';
import type { Movie } from '../types/movie';

interface Props { movies: Movie[]; value: string; onChange: (genre: string) => void }

export default function GenreFilter({ movies, value, onChange }: Props) {
  const categories = useCategories();
  const genres = ['All', ...[...new Set([...categories, ...movies.map((m) => m.genre)])].sort((a, b) => a.localeCompare(b))];
  return (
    <div className="genres" role="group" aria-label="Filter by category">
      {genres.map((g) => (
        <button key={g} type="button" aria-pressed={value === g} onClick={() => onChange(g)}>{g}</button>
      ))}
    </div>
  );
}
