export type MovieStatus = 'to-watch' | 'watching' | 'watched';

export interface Movie {
  id: number;
  title: string;
  year: number;
  genre: string;
  director: string;
  runtimeMinutes: number;
  status: MovieStatus;
  rating: number | null;
  notes: string;
  color: string;
  /** Optional film info, shown on the details page. */
  posterUrl?: string;
  synopsis?: string;
  /** Username of the person who added this film. Starter films have none. */
  addedBy?: string;
  cast?: { name: string; role: string }[];
}

export type MovieInput = Omit<Movie, 'id'>;
