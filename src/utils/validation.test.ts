import { toMovieInput, validateLogin, validateMovie, type MovieFormValues } from './validation';

const valid: MovieFormValues = {
  title: 'Arrival',
  year: '2016',
  genre: 'Sci-Fi',
  director: 'Denis Villeneuve',
  runtimeMinutes: '116',
  status: 'to-watch',
  rating: '',
  notes: '',
};

describe('validateMovie', () => {
  it('accepts a valid movie', () => {
    expect(validateMovie(valid)).toEqual({});
  });

  it('rejects an empty title and an out-of-range year', () => {
    const errors = validateMovie({ ...valid, title: '  ', year: '1500' });
    expect(errors.title).toBeDefined();
    expect(errors.year).toBeDefined();
  });

  it('requires a rating when the movie is watched', () => {
    expect(validateMovie({ ...valid, status: 'watched' }).rating).toBeDefined();
    expect(validateMovie({ ...valid, status: 'watched', rating: '8' }).rating).toBeUndefined();
  });

  it('rejects a rating above 10', () => {
    expect(validateMovie({ ...valid, rating: '11' }).rating).toBeDefined();
  });
});

describe('validateLogin and toMovieInput', () => {
  it('flags missing credentials', () => {
    const errors = validateLogin('', 'abc');
    expect(errors.username).toBeDefined();
    expect(errors.password).toBeDefined();
  });

  it('converts form text to typed values', () => {
    const input = toMovieInput({ ...valid, rating: '7' }, '#000000');
    expect(input.year).toBe(2016);
    expect(input.rating).toBe(7);
    expect(toMovieInput(valid, '#000000').rating).toBeNull();
  });
});
