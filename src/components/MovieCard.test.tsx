import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import MovieCard from './MovieCard';
import type { Movie } from '../types/movie';

const movie: Movie = {
  id: 7,
  title: 'Whiplash',
  year: 2014,
  genre: 'Drama',
  director: 'Damien Chazelle',
  runtimeMinutes: 106,
  status: 'watched',
  rating: 9,
  notes: '',
  color: '#5c2a1e',
};

describe('MovieCard', () => {
  it('links to the details page and shows rating', () => {
    render(
      <MemoryRouter>
        <MovieCard movie={movie} actions={<button>Extra</button>} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'Whiplash' })).toHaveAttribute('href', '/movies/7');
    expect(screen.getByText('9/10')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Extra' })).toBeInTheDocument();
  });
});
