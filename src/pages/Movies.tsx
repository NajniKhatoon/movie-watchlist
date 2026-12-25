import { useCanManage } from '../hooks/useCanManage';
import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import MovieCard from '../components/MovieCard';
import AddCategoryButton from '../components/AddCategoryButton';
import GenreFilter from '../components/GenreFilter';
import SearchBar from '../components/SearchBar';
import Spinner from '../components/Spinner';
import { messageOf, useMovies } from '../hooks/useMovies';
import type { Movie } from '../types/movie';

type SortKey = 'title' | 'year' | 'rating';

export default function Movies() {
  const { movies, loading, error, reload, remove } = useMovies();
  const location = useLocation();
  const flash = (location.state as { message?: string } | null)?.message;

  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('All');
  const [sortBy, setSortBy] = useState<SortKey>('title');
  const [pendingDelete, setPendingDelete] = useState<Movie | null>(null);
  const canManage = useCanManage();
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return movies
      .filter((m) => genre === 'All' || m.genre === genre)
      .filter((m) => !q || m.title.toLowerCase().includes(q) || m.director.toLowerCase().includes(q))
      .sort((a, b) => {
        if (sortBy === 'year') return b.year - a.year;
        if (sortBy === 'rating') return (b.rating ?? 0) - (a.rating ?? 0);
        return a.title.localeCompare(b.title);
      });
  }, [movies, query, genre, sortBy]);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    setActionError(null);
    try {
      await remove(pendingDelete.id);
      setPendingDelete(null);
    } catch (err) {
      setActionError(messageOf(err));
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="page">
      <div className="page-head">
        <h1>My movies</h1>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'flex-start' }}>
          <AddCategoryButton />
          <Link className="btn btn-primary" to="/movies/new">
            Add movie
          </Link>
        </div>
      </div>
      <p className="notice">Films you add are saved in this browser. Changes to the starter films last until you refresh the page.</p>
      {flash && (
        <p className="success" role="status">
          {flash}
        </p>
      )}
      {actionError && <ErrorMessage message={actionError} />}

      <div className="controls">
        <SearchBar value={query} onChange={setQuery} />
        <div className="field">
          <label htmlFor="sort">Sort by</label>
          <select id="sort" value={sortBy} onChange={(e) => setSortBy(e.target.value as SortKey)}>
            <option value="title">Title</option>
            <option value="year">Newest year</option>
            <option value="rating">Highest rating</option>
          </select>
        </div>
      </div>

      <GenreFilter movies={movies} value={genre} onChange={setGenre} />
      {loading && <Spinner label="Loading movies" />}
      {error && <ErrorMessage message={error} onRetry={() => void reload()} />}
      {!loading && !error && visible.length === 0 && (
        <EmptyState title={movies.length === 0 ? 'Your list is empty' : 'No movies match'}>
          <p>{movies.length === 0 ? 'No films have been added yet.' : 'Try a different search or category.'}</p>
        </EmptyState>
      )}
      {!loading && !error && visible.length > 0 && (
        <>
          <p className="meta" role="status">
            Showing {visible.length} of {movies.length}
          </p>
          <div className="grid">
            {visible.map((m) => (
              <MovieCard
                key={m.id}
                movie={m}
                actions={canManage(m) ? (
                  <>
                    <Link className="btn btn-small" to={`/movies/${m.id}/edit`} aria-label={`Edit ${m.title}`}>
                      Edit
                    </Link>
                    <button type="button" className="btn btn-small btn-danger" onClick={() => setPendingDelete(m)} aria-label={`Delete ${m.title}`}>
                      Delete
                    </button>
                  </>
                ) : undefined}
              />
            ))}
          </div>
        </>
      )}

      {pendingDelete && (
        <ConfirmDialog
          title="Delete this movie?"
          message={`“${pendingDelete.title}” will be removed from your list.`}
          confirmLabel="Delete movie"
          busy={deleting}
          onConfirm={() => void confirmDelete()}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
}
