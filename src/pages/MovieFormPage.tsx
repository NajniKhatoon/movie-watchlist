import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import MovieForm from '../components/MovieForm';
import Spinner from '../components/Spinner';
import { useCanManage } from '../hooks/useCanManage';
import { useMovie } from '../hooks/useMovies';
import { createMovie, updateMovie } from '../services/movieService';
import { useAuthStore } from '../store/authStore';
import type { MovieInput } from '../types/movie';

/** Add form at /movies/new, pre-populated edit form at /movies/:id/edit. */
export default function MovieFormPage() {
  const { id } = useParams();
  return id ? <EditMovie id={Number(id)} /> : <AddMovie />;
}

function AddMovie() {
  const navigate = useNavigate();
  const username = useAuthStore((s) => s.session?.user.username);
  async function handleSubmit(input: MovieInput) {
    const movie = await createMovie(input, username);
    navigate('/movies', { state: { message: `Added “${movie.title}”.` } });
  }
  return (
    <div className="page narrow">
      <h1>Add a movie</h1>
      <MovieForm submitLabel="Add movie" onSubmit={handleSubmit} />
      <p><Link to="/movies">Cancel</Link></p>
    </div>
  );
}

function EditMovie({ id }: { id: number }) {
  const navigate = useNavigate();
  const canManage = useCanManage();
  const username = useAuthStore((s) => s.session?.user.username);
  const { movie, loading, error, reload } = useMovie(id);

  async function handleSubmit(input: MovieInput) {
    const updated = await updateMovie(id, input, username);
    navigate('/movies', { state: { message: `Saved changes to “${updated.title}”.` } });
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
  if (!canManage(movie)) return <Navigate to="/movies" replace />;
  return (
    <div className="page narrow">
      <h1>Edit {movie.title}</h1>
      <MovieForm initial={movie} submitLabel="Save changes" onSubmit={handleSubmit} />
      <p><Link to="/movies">Cancel</Link></p>
    </div>
  );
}
