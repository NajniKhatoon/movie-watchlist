import { useState, type ChangeEvent, type FormEvent } from 'react';
import { messageOf } from '../hooks/useMovies';
import { useCategories } from '../hooks/useCategories';
import type { Movie, MovieInput } from '../types/movie';
import { toMovieInput, validateMovie, type MovieFormValues } from '../utils/validation';
import ErrorMessage from './ErrorMessage';
import FormField from './FormField';

const POSTER_COLORS = ['#7a2e3b', '#1f4d3a', '#2b3a55', '#7b3f61', '#8a3b12', '#4a2d73', '#1d4e5a'];

interface MovieFormProps {
  initial?: Movie;
  submitLabel: string;
  onSubmit: (input: MovieInput) => Promise<void>;
}

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function initialValues(movie?: Movie): MovieFormValues {
  return {
    title: movie?.title ?? '',
    year: movie ? String(movie.year) : '',
    genre: movie?.genre ?? '',
    director: movie?.director ?? '',
    runtimeMinutes: movie ? String(movie.runtimeMinutes) : '',
    status: movie?.status ?? 'to-watch',
    rating: movie?.rating != null ? String(movie.rating) : '',
    notes: movie?.notes ?? '',
    synopsis: movie?.synopsis ?? '',
  };
}

export default function MovieForm({ initial, submitLabel, onSubmit }: MovieFormProps) {
  const categories = useCategories();
  const [values, setValues] = useState<MovieFormValues>(() => initialValues(initial));
  const [touched, setTouched] = useState<Partial<Record<keyof MovieFormValues, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const errors = validateMovie(values);
  const isInvalid = Object.keys(errors).length > 0;
  const showError = (name: keyof MovieFormValues) => (touched[name] ? errors[name] : undefined);

  const bind = (name: keyof MovieFormValues) => ({
    name,
    value: values[name],
    onChange: (e: ChangeEvent<Control>) => setValues((v) => ({ ...v, [name]: e.target.value }) as MovieFormValues),
    onBlur: () => setTouched((t) => ({ ...t, [name]: true })),
  });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (isInvalid || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const color = initial?.color ?? POSTER_COLORS[values.title.trim().length % POSTER_COLORS.length];
      await onSubmit(toMovieInput(values, color));
    } catch (err) {
      setSubmitError(messageOf(err));
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="form">
      <FormField id="title" label="Title" error={showError('title')}>
        {(p) => <input {...p} type="text" {...bind('title')} />}
      </FormField>
      <div className="form-row">
        <FormField id="year" label="Year" error={showError('year')}>
          {(p) => <input {...p} type="text" inputMode="numeric" {...bind('year')} />}
        </FormField>
        <FormField id="runtimeMinutes" label="Runtime (minutes)" error={showError('runtimeMinutes')}>
          {(p) => <input {...p} type="text" inputMode="numeric" {...bind('runtimeMinutes')} />}
        </FormField>
      </div>
      <div className="form-row">
        <FormField id="genre" label="Genre" error={showError('genre')}>
          {(p) => (
            <select {...p} {...bind('genre')}>
              <option value="">Choose a category</option>
              {[...new Set([...categories, ...(values.genre ? [values.genre] : [])])].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          )}
        </FormField>
        <FormField id="director" label="Director (optional)" error={showError('director')}>
          {(p) => <input {...p} type="text" {...bind('director')} />}
        </FormField>
      </div>
      <div className="form-row">
        <FormField id="rating" label="Rating, 1 to 10 (optional)" error={showError('rating')}>
          {(p) => <input {...p} type="text" inputMode="numeric" {...bind('rating')} />}
        </FormField>
      </div>
      <FormField id="synopsis" label="Description (optional)">
        {(p) => <textarea {...p} rows={3} maxLength={500} {...bind('synopsis')} />}
      </FormField>
      <FormField id="notes" label="Notes (optional)" error={showError('notes')}>
        {(p) => <textarea {...p} rows={3} {...bind('notes')} />}
      </FormField>
      {submitError && <ErrorMessage message={submitError} />}
      <button type="submit" className="btn btn-primary" disabled={isInvalid || submitting}>
        {submitting ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}
