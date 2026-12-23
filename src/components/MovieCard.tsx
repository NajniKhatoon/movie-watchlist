import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Movie } from '../types/movie';
import Poster from './Poster';

interface MovieCardProps {
  movie: Movie;
  /** Optional buttons or links shown under the details (e.g. Edit, Delete). */
  actions?: ReactNode;
}

export default function MovieCard({ movie, actions }: MovieCardProps) {
  return (
    <article className="card">
      <Poster movie={movie}>
        <h3>
          <Link to={`/movies/${movie.id}`}>{movie.title}</Link>
        </h3>
      </Poster>
      <div className="card-body">
        <p className="meta">
          {movie.year}, {movie.genre}
        </p>
        {movie.synopsis && <p className="card-desc">{movie.synopsis}</p>}
        <p className="card-row">
          {movie.rating !== null && <span aria-label={`Rated ${movie.rating} out of 10`}>{movie.rating}/10</span>}
        </p>
        {actions && <div className="card-actions">{actions}</div>}
      </div>
    </article>
  );
}
