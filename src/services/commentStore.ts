export interface Comment {
  id: string;
  user: string;
  text: string;
  stars: number;
  spoiler: boolean;
  likes: string[];
  reports?: string[];
  date: string;
}

export const COMMENT_PREFIX = 'reel-list.comments.';

export function readComments(film: string): Comment[] {
  try {
    return JSON.parse(localStorage.getItem(COMMENT_PREFIX + film) ?? '[]') as Comment[];
  } catch {
    return [];
  }
}

export function writeComments(film: string, list: Comment[]) {
  try {
    localStorage.setItem(COMMENT_PREFIX + film, JSON.stringify(list));
  } catch {
    // Storage unavailable: comments last until the page closes.
  }
}

/** Every comment on every film, for the admin moderation list. */
export function allComments(): { film: string; comment: Comment }[] {
  const out: { film: string; comment: Comment }[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(COMMENT_PREFIX)) {
      const film = key.slice(COMMENT_PREFIX.length);
      readComments(film).forEach((comment) => out.push({ film, comment }));
    }
  }
  return out;
}
