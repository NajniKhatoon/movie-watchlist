import { useState } from 'react';
import { Link } from 'react-router-dom';
import AddCategoryButton from '../components/AddCategoryButton';
import ConfirmDialog from '../components/ConfirmDialog';
import { useCategories } from '../hooks/useCategories';
import { useMovies } from '../hooks/useMovies';
import { readActivity, logActivity } from '../services/activityLog';
import { removeCategory, renameCategory } from '../services/categories';
import { deleteAccount, listAccounts, setSuspended } from '../services/authService';
import { applyGenreRenames } from '../services/movieService';
import { allComments, readComments, writeComments } from '../services/commentStore';
import { allTime, formatDuration } from '../services/screenTime';
import { filmKey, getFeatured, setFeatured } from '../services/siteSettings';
import type { Movie } from '../types/movie';

const POWERS = [
  'Edit and delete any film, including ones users added',
  'Delete any comment, or redact a malicious one',
  'Review comments that users have reported',
  'Suspend or delete user accounts',
  'Add, rename and delete film categories',
  'Choose which films appear in the home carousel',
  'Edit the About, Help, Contact, Privacy and Terms pages',
  'See everything the admin has done in the activity log',
];

const PAGES: [string, string][] = [['about', 'About'], ['help', 'Help'], ['contact', 'Contact'], ['privacy', 'Privacy'], ['terms', 'Terms of use']];

/** The admin's controls, shown on the Dashboard page. */
export default function AdminTools() {
  const { movies, remove, reload } = useMovies();
  const [featured, setFeaturedState] = useState(getFeatured);
  const [accounts, setAccounts] = useState(listAccounts);
  const [comments, setComments] = useState(allComments);
  const [activity, setActivity] = useState(readActivity);
  const [reportedOnly, setReportedOnly] = useState(false);
  const [deleting, setDeleting] = useState<Movie | null>(null);
  const times = allTime();
  const categories = useCategories();
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [catToDelete, setCatToDelete] = useState<string | null>(null);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);
  const [catMessage, setCatMessage] = useState<string | null>(null);

  const refresh = () => { setComments(allComments()); setActivity(readActivity()); setAccounts(listAccounts()); };
  const reportCount = (c: { reports?: string[] }) => (c.reports ?? []).length;
  const reported = comments.filter((x) => reportCount(x.comment) > 0);
  const shownComments = reportedOnly ? reported : comments;
  const totalTime = Object.values(times).reduce((n, t) => n + t.totalSeconds, 0);
  const people = [...new Set([...accounts.map((a) => a.username), ...Object.keys(times)])].sort();

  function toggleFeatured(key: string) {
    const next = featured.includes(key) ? featured.filter((k) => k !== key) : [...featured, key];
    setFeatured(next);
    setFeaturedState(next);
  }

  function moderate(film: string, id: string, by: string, how: 'delete' | 'redact' | 'dismiss') {
    const title = film.split('|')[0];
    writeComments(film, readComments(film).flatMap((c) => {
      if (c.id !== id) return [c];
      if (how === 'delete') return [];
      return [how === 'redact' ? { ...c, text: '[Removed by admin]', spoiler: false, reports: [] } : { ...c, reports: [] }];
    }));
    logActivity('admin', how === 'delete' ? 'deleted comment' : how === 'redact' ? 'redacted comment' : 'dismissed reports on comment', `by ${by} on ${title}`);
    refresh();
  }

  async function confirmDelete() {
    if (!deleting) return;
    await remove(deleting.id);
    setDeleting(null);
    refresh();
  }

  return (
    <>

      <div className="stat-grid">
        <div className="stat"><strong>{movies.length}</strong>Films</div>
        <div className="stat"><strong>{people.length}</strong>Users</div>
        <div className="stat"><strong>{comments.length}</strong>Comments</div>
        <div className="stat"><strong>{reported.length}</strong>Reported</div>
        <div className="stat"><strong>{formatDuration(totalTime)}</strong>Time on site</div>
      </div>

      <section>
        <h2>What the admin can do</h2>
        <ul className="powers">{POWERS.map((p) => <li key={p}>✓ {p}</li>)}</ul>
        <p className="meta">Regular users can’t see these controls. They can add films and edit or delete only their own films, and comment, report and delete their own comments.</p>
      </section>

      <section>
        <h2>Films: edit, delete</h2>
        <p><Link className="btn btn-primary" to="/movies/new">Add a film</Link></p>
        <ul className="admin-list">
          {movies.map((m) => (
            <li key={m.id}>
              <Link to={`/movies/${m.id}`}>{m.title}</Link> ({m.year}){' '}
              <Link className="btn btn-small" to={`/movies/${m.id}/edit`}>Edit</Link>{' '}
              <button type="button" className="btn btn-small btn-danger" onClick={() => setDeleting(m)}>Delete</button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Categories: add, edit, delete</h2>
        <AddCategoryButton />
        {catMessage && <p className="field-error" role="alert">{catMessage}</p>}
        <ul className="admin-list" style={{ marginTop: '1rem' }}>
          {categories.map((c) => {
            const used = movies.filter((m) => m.genre === c).length;
            return (
              <li key={c}>
                {editing === c ? (
                  <form className="inline-form" onSubmit={(e) => {
                    e.preventDefault();
                    const problem = renameCategory(c, draft);
                    if (problem) { setCatMessage(problem); return; }
                    applyGenreRenames();
                    logActivity('admin', 'renamed category', `${c} to ${draft.trim()}`);
                    setEditing(null);
                    setCatMessage(null);
                    void reload();
                    refresh();
                  }}>
                    <label htmlFor="rename-category" className="meta">Rename “{c}”</label>
                    <input id="rename-category" value={draft} maxLength={30} onChange={(e) => setDraft(e.target.value)} autoFocus />
                    <button type="submit" className="btn btn-small btn-primary">Save</button>
                    <button type="button" className="btn btn-small" onClick={() => { setEditing(null); setCatMessage(null); }}>Cancel</button>
                  </form>
                ) : (
                  <>
                    <strong>{c}</strong> <span className="meta">({used} film{used === 1 ? '' : 's'})</span>{' '}
                    <button type="button" className="btn btn-small" aria-label={`Edit ${c}`} onClick={() => { setEditing(c); setDraft(c); setCatMessage(null); }}>Edit</button>{' '}
                    <button type="button" className="btn btn-small btn-danger" aria-label={`Delete ${c}`} onClick={() => {
                      if (used > 0) { setCatMessage(`“${c}” is used by ${used} film${used === 1 ? '' : 's'}. Rename it, or change those films first.`); return; }
                      setCatToDelete(c);
                    }}>Delete</button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
        <p className="meta">Categories appear in the film form and the category filters. Renaming also renames them on the films that use them. A category can be deleted only while no film uses it.</p>
      </section>

      <section>
        <h2>Comments: review, redact, delete</h2>
        <label className="check"><input type="checkbox" checked={reportedOnly} onChange={(e) => setReportedOnly(e.target.checked)} /> Show reported only ({reported.length})</label>
        {shownComments.length === 0 && <p className="meta">No comments to show.</p>}
        {shownComments.map(({ film, comment: c }) => (
          <article key={c.id} className="comment">
            <div>
              <p className="meta"><strong>{c.user}</strong> on {film.split('|')[0]} {c.date} {reportCount(c) > 0 && <span className="gold">{reportCount(c)} report(s)</span>}</p>
              <p>{c.text}</p>
              <button type="button" className="btn btn-small" onClick={() => moderate(film, c.id, c.user, 'redact')}>Redact</button>{' '}
              <button type="button" className="btn btn-small btn-danger" onClick={() => moderate(film, c.id, c.user, 'delete')}>Delete</button>{' '}
              {reportCount(c) > 0 && <button type="button" className="btn btn-small" onClick={() => moderate(film, c.id, c.user, 'dismiss')}>Dismiss reports</button>}
            </div>
          </article>
        ))}
      </section>

      <section>
        <h2>Users: suspend, delete</h2>
        <p className="meta">Suspending applies at the person’s next sign-in.</p>
        <table className="dash-table">
          <thead><tr><th>User</th><th>Email</th><th>Comments</th><th>Time on site</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {people.map((name) => {
              const acc = accounts.find((a) => a.username === name);
              return (
                <tr key={name}>
                  <td>{name}</td>
                  <td>{acc?.email ?? '–'}</td>
                  <td>{comments.filter((x) => x.comment.user === name).length}</td>
                  <td>{formatDuration(times[name]?.totalSeconds ?? 0)}</td>
                  <td>{acc?.suspended ? <span className="gold">Suspended</span> : 'Active'}</td>
                  <td>
                    {acc ? (
                      <>
                        <button type="button" className="btn btn-small" onClick={() => { setSuspended(name, !acc.suspended); logActivity('admin', acc.suspended ? 'unsuspended user' : 'suspended user', name); refresh(); }}>{acc.suspended ? 'Unsuspend' : 'Suspend'}</button>{' '}
                        <button type="button" className="btn btn-small btn-danger" onClick={() => setUserToDelete(name)}>Delete</button>
                      </>
                    ) : '–'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Home carousel</h2>
        <p className="meta">Tick the films to feature. With none ticked, the five newest are shown.</p>
        <ul className="admin-list">
          {movies.map((m) => (
            <li key={m.id}><label className="check"><input type="checkbox" checked={featured.includes(filmKey(m))} onChange={() => toggleFeatured(filmKey(m))} /> {m.title} ({m.year})</label></li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Site pages: edit</h2>
        <p className="meta">Open a page and press “Edit this page”.</p>
        <p>{PAGES.map(([slug, label]) => <Link key={slug} className="btn btn-small" to={`/info/${slug}`} style={{ marginRight: '0.5rem' }}>{label}</Link>)}</p>
      </section>

      <section>
        <h2>Activity log</h2>
        {activity.length === 0 && <p className="meta">Nothing yet. Admin actions appear here.</p>}
        <ul className="admin-list">
          {activity.slice(0, 30).map((a) => (
            <li key={a.at + a.action + a.target}><span className="meta">{new Date(a.at).toLocaleString()}</span> {a.actor} {a.action}: {a.target}</li>
          ))}
        </ul>
      </section>

      {catToDelete && (
        <ConfirmDialog title="Delete this category?" message={`“${catToDelete}” will be removed from the film form and the filters.`} confirmLabel="Delete category" busy={false}
          onConfirm={() => { removeCategory(catToDelete); logActivity('admin', 'deleted category', catToDelete); setCatToDelete(null); setCatMessage(null); refresh(); }}
          onCancel={() => setCatToDelete(null)} />
      )}
      {userToDelete && (
        <ConfirmDialog title="Delete this account?" message={`The account “${userToDelete}” will be removed. Their comments stay until you delete them.`} confirmLabel="Delete account" busy={false}
          onConfirm={() => { deleteAccount(userToDelete); logActivity('admin', 'deleted user', userToDelete); setUserToDelete(null); refresh(); }}
          onCancel={() => setUserToDelete(null)} />
      )}
      {deleting && (
        <ConfirmDialog title="Delete this movie?" message={`“${deleting.title}” will be removed from your list.`} confirmLabel="Delete movie" busy={false} onConfirm={() => void confirmDelete()} onCancel={() => setDeleting(null)} />
      )}
    </>
  );
}
