import { useCanManage } from '../hooks/useCanManage';
import { useAuthStore } from '../store/authStore';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import ErrorMessage from '../components/ErrorMessage';
import Spinner from '../components/Spinner';
import Comments from '../components/Comments';
import Poster, { Backdrop } from '../components/Poster';
import { messageOf, useMovie } from '../hooks/useMovies';
import { deleteMovie } from '../services/movieService';

export default function MovieDetails() {
  const { id } = useParams();
  const movieId = Number(id);
  const { movie, loading, error, reload } = useMovie(movieId);
  const navigate = useNavigate();
  const [tab, setTab] = useState<'Cast' | 'Details' | 'Genre'>('Cast');
  const canManage = useCanManage();
  const username = useAuthStore((s) => s.session?.user.username);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteMovie(movieId, username);
      navigate('/movies', { state: { message: 'Movie deleted.' } });
    } catch (err) {
      setActionError(messageOf(err));
      setConfirming(false);
      setDeleting(false);
    }
  }

  if (loading) return <div className="page"><Spinner label="Loading movie" /></div>;
  if (error || !movie) {
    return (
      <div className="page">
        <ErrorMessage message={error ?? 'That movie could not be found.'} onRetry={() => void reload()} />
        <p><Link to="/movies">Back to my movies</Link></p>
      </div>
    );
  }

  const tabs = {
    Cast: movie.cast?.length ? (
      <ul className="chips">
        {movie.cast.map((c) => (
          <li key={c.name}><strong>{c.name}</strong> as {c.role}</li>
        ))}
      </ul>
    ) : <p>No cast added.</p>,
    Details: <p>{movie.year}, {movie.runtimeMinutes} minutes. Directed by {movie.director || 'not added'}.</p>,
    Genre: <ul className="chips"><li>{movie.genre}</li></ul>,
  };

  return (
    <div className="film">
      <Backdrop movie={movie} />
      <div className="film-grid">
        <div className="film-poster"><Poster movie={movie} /></div>
        <div>
          <h1>{movie.title}</h1>
          <p className="meta">{movie.year}, directed by {movie.director || 'unknown'}</p>
          <p className="synopsis">{movie.synopsis ?? 'No synopsis yet.'}</p>
          <div className="tabs">
            {(Object.keys(tabs) as (keyof typeof tabs)[]).map((t) => (
              <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>
            ))}
          </div>
          {tabs[tab]}
          <Comments key={movie.id} filmKey={`${movie.title}|${movie.year}`} />
        </div>
        <aside className="film-side">
          <p className="score">{movie.rating !== null ? `${movie.rating}/10` : 'Not rated'}</p>
          <p>{movie.notes || 'No notes'}</p>
          {actionError && <ErrorMessage message={actionError} />}
          {canManage(movie) && (
            <>
              <Link className="btn btn-primary" to={`/movies/${movie.id}/edit`}>Edit movie</Link>
              <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>Delete movie</button>
            </>
          )}
          <Link to="/movies">Back to my movies</Link>
        </aside>
      </div>
      {confirming && (
        <ConfirmDialog
          title="Delete this movie?"
          message={`“${movie.title}” will be removed from your list.`}
          confirmLabel="Delete movie"
          busy={deleting}
          onConfirm={() => void handleDelete()}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  );
}
