export interface Activity { at: number; actor: string; action: string; target: string }

const KEY = 'reel-list.activity';

export function readActivity(): Activity[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Activity[];
  } catch {
    return [];
  }
}

/** Records something an admin did, newest first, keeping the last 200. */
export function logActivity(actor: string, action: string, target: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify([{ at: Date.now(), actor, action, target }, ...readActivity()].slice(0, 200)));
  } catch {
    // Storage unavailable: the log is skipped.
  }
}
