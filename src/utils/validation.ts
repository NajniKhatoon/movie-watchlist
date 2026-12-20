import type { MovieInput, MovieStatus } from '../types/movie';

export interface MovieFormValues {
  title: string;
  year: string;
  genre: string;
  director: string;
  runtimeMinutes: string;
  status: MovieStatus;
  rating: string;
  notes: string;
  synopsis?: string;
}

export type MovieFormErrors = Partial<Record<keyof MovieFormValues, string>>;

const FIRST_FILM_YEAR = 1888;

export function validateMovie(values: MovieFormValues): MovieFormErrors {
  const errors: MovieFormErrors = {};
  const maxYear = new Date().getFullYear() + 5;

  const title = values.title.trim();
  if (!title) errors.title = 'Enter a title.';
  else if (title.length > 100) errors.title = 'Keep the title under 100 characters.';

  const year = Number(values.year);
  if (!values.year.trim() || !Number.isInteger(year) || year < FIRST_FILM_YEAR || year > maxYear) {
    errors.year = `Enter a year between ${FIRST_FILM_YEAR} and ${maxYear}.`;
  }

  if (!values.genre.trim()) errors.genre = 'Choose a category.';

  const runtime = Number(values.runtimeMinutes);
  if (!values.runtimeMinutes.trim() || !Number.isInteger(runtime) || runtime < 1 || runtime > 500) {
    errors.runtimeMinutes = 'Enter the runtime in minutes, from 1 to 500.';
  }

  const ratingText = values.rating.trim();
  if (ratingText !== '') {
    const rating = Number(ratingText);
    if (!Number.isInteger(rating) || rating < 1 || rating > 10) {
      errors.rating = 'Rate it with a whole number from 1 to 10.';
    }
  } else if (values.status === 'watched') {
    errors.rating = 'Add a rating for a movie you have watched.';
  }

  if (values.notes.length > 300) errors.notes = 'Keep notes under 300 characters.';

  return errors;
}

export function validateLogin(username: string, password: string) {
  const errors: { username?: string; password?: string } = {};
  if (!username.trim()) errors.username = 'Enter your username or email.';
  if (password.length < 4) errors.password = 'Enter your password (at least 4 characters).';
  return errors;
}

export function toMovieInput(values: MovieFormValues, color: string): MovieInput {
  const rating = values.rating.trim();
  return {
    title: values.title.trim(),
    year: Number(values.year),
    genre: values.genre.trim(),
    director: values.director.trim(),
    runtimeMinutes: Number(values.runtimeMinutes),
    status: values.status,
    rating: rating === '' ? null : Number(rating),
    notes: values.notes.trim(),
    color,
    synopsis: values.synopsis?.trim() || undefined,
  };
}

export const PASSWORD_RULES: [string, RegExp][] = [
  ['At least 8 characters', /.{8,}/],
  ['One capital letter', /[A-Z]/],
  ['One number', /[0-9]/],
  ['One special character', /[^A-Za-z0-9\s]/],
];

export function validateSignUp(username: string, email: string, password: string, confirm: string) {
  const errors: { username?: string; email?: string; password?: string; confirm?: string } = {};
  if (!/^\w{3,20}$/.test(username.trim())) errors.username = 'Use 3 to 20 letters, numbers or underscores.';
  if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[A-Za-z]{2,}$/.test(email.trim())) errors.email = 'Enter a valid email address.';
  if (!PASSWORD_RULES.every(([, rule]) => rule.test(password))) errors.password = 'Meet all the password requirements.';
  if (confirm !== password) errors.confirm = 'Passwords do not match.';
  return errors;
}
