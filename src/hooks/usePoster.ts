import { useEffect, useState } from 'react';
import type { Movie } from '../types/movie';

const cache = new Map<string, Promise<string | null>>();

/** Looks up the film's Wikipedia article and returns its lead image (usually the poster). */
async function findPoster(title: string, year: number): Promise<string | null> {
  for (const name of [`${title} (${year} film)`, `${title} (film)`, title]) {
    try {
      const page = encodeURIComponent(name.replace(/ /g, '_'));
      const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${page}`);
      if (!res.ok) continue;
      const data = await res.json();
      // Make sure this is the film, not a book or song with the same name.
      const about = `${data.description ?? ''} ${data.extract ?? ''}`;
      if (/film/i.test(about) && about.includes(String(year)) && data.thumbnail) {
        return data.thumbnail.source as string;
      }
    } catch {
      return null;
    }
  }
  return null;
}

export function usePoster({ title, year, posterUrl }: Movie) {
  const [src, setSrc] = useState<string | null>(posterUrl ?? null);

  useEffect(() => {
    let active = true;
    setSrc(posterUrl ?? null);
    if (posterUrl || import.meta.env.MODE === 'test') return;
    const key = `${title}|${year}`;
    if (!cache.has(key)) cache.set(key, findPoster(title, year));
    void cache.get(key)!.then((url) => active && setSrc(url));
    return () => {
      active = false;
    };
  }, [title, year, posterUrl]);

  return src;
}
