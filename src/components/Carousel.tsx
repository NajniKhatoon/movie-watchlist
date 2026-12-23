import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Movie } from '../types/movie';
import Poster, { Backdrop } from './Poster';

export default function Carousel({ movies }: { movies: Movie[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = movies.length;
  const movie = movies[index % count];
  const go = (step: number) => setIndex((i) => (i + step + count) % count);

  useEffect(() => {
    if (paused || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), 6000);
    return () => clearInterval(timer);
  }, [paused, count]);

  return (
    <section className="carousel" aria-roledescription="carousel" aria-label="Featured films"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <Backdrop key={`bg-${movie.id}`} movie={movie} />
      <div className="slide" key={movie.id}>
        <div className="slide-poster"><Poster movie={movie} /></div>
        <div>
          <h1>{movie.title}</h1>
          <p className="meta">{movie.year}, {movie.genre}, {movie.runtimeMinutes} min</p>
          <p>{movie.synopsis}</p>
          <Link className="btn btn-light" to={`/movies/${movie.id}`}>View details</Link>
        </div>
      </div>
      <div className="carousel-nav">
        <button type="button" className="btn btn-small" onClick={() => go(-1)} aria-label="Previous film">‹</button>
        {movies.map((m, i) => (
          <button key={m.id} type="button" className="dot" aria-label={`Show ${m.title}`} aria-current={m.id === movie.id} onClick={() => setIndex(i)} />
        ))}
        <button type="button" className="btn btn-small" onClick={() => go(1)} aria-label="Next film">›</button>
      </div>
    </section>
  );
}
