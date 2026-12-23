import type { ReactNode } from 'react';
import { usePoster } from '../hooks/usePoster';
import type { Movie } from '../types/movie';

/** Poster image over a colour tile; the tile stays if no image is found. */
export default function Poster({ movie, children }: { movie: Movie; children?: ReactNode }) {
  const src = usePoster(movie);
  return (
    <div className={src ? 'poster has-image' : 'poster'} style={{ backgroundColor: movie.color }}>
      {src && <img src={src} alt={children ? '' : `${movie.title} poster`} loading="lazy" />}
      {children}
    </div>
  );
}

export function Backdrop({ movie }: { movie: Movie }) {
  const src = usePoster(movie);
  return (
    <div className="backdrop" style={{ backgroundColor: movie.color }} aria-hidden="true">
      {src && <img src={src} alt="" />}
    </div>
  );
}
