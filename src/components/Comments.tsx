import { useState, type FormEvent } from 'react';
import { useIsAdmin } from '../hooks/useIsAdmin';
import { logActivity } from '../services/activityLog';
import { readComments, writeComments, type Comment } from '../services/commentStore';
import { useAuthStore } from '../store/authStore';

export default function Comments({ filmKey }: { filmKey: string }) {
  const user = useAuthStore((s) => s.session?.user.username ?? '');
  const isAdmin = useIsAdmin();
  const [list, setList] = useState(() => readComments(filmKey));
  const [text, setText] = useState('');
  const [stars, setStars] = useState(0);
  const [spoiler, setSpoiler] = useState(false);
  const [revealed, setRevealed] = useState<string[]>([]);

  function save(next: Comment[]) {
    setList(next);
    writeComments(filmKey, next);
  }

  function post(e: FormEvent) {
    e.preventDefault();
    if (!text.trim() || !user) return;
    save([{ id: crypto.randomUUID(), user, text: text.trim(), stars, spoiler, likes: [], reports: [], date: new Date().toLocaleDateString() }, ...list]);
    setText('');
    setStars(0);
    setSpoiler(false);
  }

  function adminRemove(c: Comment, redact: boolean) {
    logActivity('admin', redact ? 'redacted comment' : 'deleted comment', `by ${c.user} on ${filmKey.split('|')[0]}`);
    save(redact ? list.map((x) => (x.id === c.id ? { ...x, text: '[Removed by admin]', spoiler: false, reports: [] } : x)) : list.filter((x) => x.id !== c.id));
  }

  const change = (id: string, fn: (c: Comment) => Comment) => save(list.map((c) => (c.id === id ? fn(c) : c)));
  const toggle = (arr: string[] = []) => (arr.includes(user) ? arr.filter((u) => u !== user) : [...arr, user]);

  return (
    <section className="comments" aria-labelledby="comments-title">
      <h2 id="comments-title">Reviews ({list.length})</h2>
      <form className="form" onSubmit={post}>
        <label htmlFor="comment">Your comment</label>
        <textarea id="comment" rows={3} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} />
        <div className="stars" role="group" aria-label="Your star rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" aria-label={`${n} stars`} aria-pressed={stars === n} onClick={() => setStars(stars === n ? 0 : n)}>{n <= stars ? '★' : '☆'}</button>
          ))}
        </div>
        <label className="check"><input type="checkbox" checked={spoiler} onChange={(e) => setSpoiler(e.target.checked)} /> Contains spoilers</label>
        <button type="submit" className="btn btn-primary" disabled={!text.trim()}>Post comment</button>
      </form>
      {list.length === 0 && <p className="meta">No comments yet. Be the first.</p>}
      {list.map((c) => (
        <article key={c.id} className="comment">
          <span className="avatar" aria-hidden="true">{c.user[0].toUpperCase()}</span>
          <div>
            <p className="meta">Review by <strong>{c.user}</strong> <span className="gold">{'★'.repeat(c.stars)}</span> {c.date}</p>
            {c.spoiler && !revealed.includes(c.id) ? (
              <button type="button" className="text-button" onClick={() => setRevealed([...revealed, c.id])}>This comment has spoilers. Show it</button>
            ) : <p>{c.text}</p>}
            <button type="button" className="text-button" aria-pressed={c.likes.includes(user)} onClick={() => change(c.id, (x) => ({ ...x, likes: toggle(x.likes) }))}>♥ Like ({c.likes.length})</button>
            {c.user !== user && (
              <button type="button" className="text-button" aria-pressed={(c.reports ?? []).includes(user)} onClick={() => change(c.id, (x) => ({ ...x, reports: toggle(x.reports) }))}>
                {(c.reports ?? []).includes(user) ? 'Reported' : 'Report'}
              </button>
            )}
            {c.user === user && (
              <button type="button" className="text-button" onClick={() => save(list.filter((x) => x.id !== c.id))}>Delete</button>
            )}
            {isAdmin && c.user !== user && (
              <>
                <button type="button" className="text-button" onClick={() => adminRemove(c, true)}>Redact</button>
                <button type="button" className="text-button" onClick={() => adminRemove(c, false)}>Delete (admin)</button>
              </>
            )}
            {isAdmin && (c.reports ?? []).length > 0 && <span className="gold"> {(c.reports ?? []).length} report(s)</span>}
          </div>
        </article>
      ))}
    </section>
  );
}
