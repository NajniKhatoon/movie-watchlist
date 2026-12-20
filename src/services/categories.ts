const KEY = 'reel-list.categories.v2';
const OLD_KEY = 'reel-list.categories';
export const DEFAULT_CATEGORIES: string[] = ["Action", "Adventure", "Animation", "Comedy", "Documentary", "Drama", "Fantasy", "Horror", "Mystery", "Romance", "Sci-Fi", "Thriller"];

interface State {
  list: string[];
  /** Old name to new name, applied to films when they load. */
  renames: Record<string, string>;
}

let version = 0;
const listeners = new Set<() => void>();
export const subscribeCategories = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};
export const categoriesVersion = () => version;

function read(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as State;
    // First run, or categories saved by an earlier version.
    const added = JSON.parse(localStorage.getItem(OLD_KEY) ?? '[]') as string[];
    return { list: [...new Set([...DEFAULT_CATEGORIES, ...added])], renames: {} };
  } catch {
    return { list: [...DEFAULT_CATEGORIES], renames: {} };
  }
}

function save(state: State) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage unavailable: the change lasts until the page closes.
  }
  version += 1;
  listeners.forEach((fn) => fn());
}

const byName = (a: string, b: string) => a.localeCompare(b);
export const getCategories = () => [...read().list].sort(byName);
export const readRenames = () => read().renames;

function check(name: string, ignore?: string): string | null {
  if (!name) return 'Enter a category name.';
  if (name.length > 30) return 'Use 30 characters or fewer.';
  if (read().list.some((c) => c !== ignore && c.toLowerCase() === name.toLowerCase())) return 'That category already exists.';
  return null;
}

const tidy = (name: string) => name.trim().replace(/\s+/g, ' ');

/** Returns an error message, or null when the category was added. */
export function addCategory(name: string): string | null {
  const clean = tidy(name);
  const problem = check(clean);
  if (problem) return problem;
  const state = read();
  save({ ...state, list: [...state.list, clean] });
  return null;
}

/** Renames a category. Films that use it are renamed too (see applyGenreRenames). */
export function renameCategory(oldName: string, newName: string): string | null {
  const clean = tidy(newName);
  const problem = check(clean, oldName);
  if (problem) return problem;
  if (clean === oldName) return null;
  const state = read();
  const renames = Object.fromEntries(Object.entries(state.renames).map(([from, to]) => [from, to === oldName ? clean : to]));
  save({ list: state.list.map((c) => (c === oldName ? clean : c)), renames: { ...renames, [oldName]: clean } });
  return null;
}

/** Deletes a category. The caller makes sure no film uses it first. */
export function removeCategory(name: string) {
  const state = read();
  save({ ...state, list: state.list.filter((c) => c !== name) });
}
