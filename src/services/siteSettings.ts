export const filmKey = (m: { title: string; year: number }) => `${m.title}|${m.year}`;

const FEATURED_KEY = 'reel-list.featured';

/** Film keys the admin chose for the home carousel. Empty means "newest five". */
export function getFeatured(): string[] {
  try {
    return JSON.parse(localStorage.getItem(FEATURED_KEY) ?? '[]') as string[];
  } catch {
    return [];
  }
}

export function setFeatured(keys: string[]) {
  localStorage.setItem(FEATURED_KEY, JSON.stringify(keys));
}

const pageKey = (page: string) => `reel-list.page.${page}`;
export type Sections = [string, string][];

export const sectionsToText = (s: Sections) => s.map(([h, b]) => `## ${h}\n${b}`).join('\n\n');

export function textToSections(text: string): Sections {
  return text
    .split(/^## /m)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const [heading, ...body] = chunk.split('\n');
      return [heading.trim(), body.join('\n').trim()] as [string, string];
    });
}

export function getPageOverride(page: string): Sections | null {
  try {
    const raw = localStorage.getItem(pageKey(page));
    return raw ? (JSON.parse(raw) as Sections) : null;
  } catch {
    return null;
  }
}

export function setPageOverride(page: string, sections: Sections | null) {
  if (sections) localStorage.setItem(pageKey(page), JSON.stringify(sections));
  else localStorage.removeItem(pageKey(page));
}
