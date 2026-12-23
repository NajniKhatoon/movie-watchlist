import { Link } from 'react-router-dom';
import { usePoster } from '../hooks/usePoster';
import type { Movie } from '../types/movie';

/** Wide thumbnail: blurred artwork behind, full poster on the right, title on the left. */
export default function Tile({ movie }: { movie: Movie }) {
  const src = usePoster(movie);
  return (
    <Link className="tile" to={`/movies/${movie.id}`} style={{ backgroundColor: movie.color }}>
      {src && <img className="tile-bg" src={src} alt="" loading="lazy" />}
      {src && <img className="tile-poster" src={src} alt="" loading="lazy" />}
      <span className="tile-title">{movie.title}</span>
      {movie.year >= 2026 && <span className="badge">New release</span>}
    </Link>
  );
}
