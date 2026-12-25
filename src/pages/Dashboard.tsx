import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminTools from './Admin';
import { useIsAdmin } from '../hooks/useIsAdmin';
import { useMovies } from '../hooks/useMovies';
import { listAccounts } from '../services/authService';
import { allComments } from '../services/commentStore';
import { formatDuration, readTime, today } from '../services/screenTime';
import { filmKey } from '../services/siteSettings';
import { useAuthStore } from '../store/authStore';

/** The signed-in user's own information, reviews, ratings and time on the site. */
export default function Dashboard() {
  const session = useAuthStore((s) => s.session);
  const isAdmin = useIsAdmin();
  const { movies } = useMovies();
  const username = session?.user.username ?? '';
  const [tick, setTick] = useState(0);

  // Refresh the time figures while the page is open.
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 5000);
    return () => clearInterval(t);
  }, []);

  const account = listAccounts().find((a) => a.username === username);
  const time = readTime(username);
  const mine = allComments().filter((x) => x.comment.user === username);
  const rated = mine.filter((x) => x.comment.stars > 0);
  const average = rated.length ? (rated.reduce((n, x) => n + x.comment.stars, 0) / rated.length).toFixed(1) : '–';
  const reviewedFilms = [...new Set(mine.map((x) => x.film))];
  const added = movies.filter((m) => m.addedBy === username);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000).toISOString().slice(0, 10);
    return { d, label: d.slice(5), seconds: time.byDay[d] ?? 0 };
  });
  const maxDay = Math.max(60, ...days.map((x) => x.seconds));
  const linkFor = (key: string) => movies.find((m) => filmKey(m) === key);
  void tick;

  return (
    <div className="page">
      <h1>{isAdmin ? 'Dashboard' : 'My dashboard'}</h1>
      {isAdmin && <AdminTools />}

      <section>
        <h2>My information</h2>
        <dl className="info-grid">
          <dt>Name</dt><dd>{session?.user.name}</dd>
          <dt>Username</dt><dd>{username}</dd>
          <dt>Email</dt><dd>{account?.email ?? 'Not available'}</dd>
          <dt>Sign-in method</dt><dd>Username and password</dd>
          <dt>Role</dt><dd>{isAdmin ? 'Admin' : 'Member'}</dd>
          <dt>Member since</dt><dd>{account?.createdAt ? new Date(account.createdAt).toLocaleDateString() : 'Not available'}</dd>
        </dl>
      </section>

      <section>
        <h2>Time on this site</h2>
        <div className="stat-grid">
          <div className="stat"><strong>{formatDuration(time.totalSeconds)}</strong>Total</div>
          <div className="stat"><strong>{formatDuration(time.byDay[today()] ?? 0)}</strong>Today</div>
          <div className="stat"><strong>{time.visits}</strong>Visits</div>
        </div>
        <div className="bars" aria-label="Time on the site over the last 7 days">
          {days.map((x) => (
            <div key={x.d} className="bar-col" title={`${x.label}: ${formatDuration(x.seconds)}`}>
              <div className="bar" style={{ height: `${(x.seconds / maxDay) * 100}%` }} />
              <span>{x.label}</span>
            </div>
          ))}
        </div>
        <p className="meta">Counted while the site is open in a visible tab, on this browser only.</p>
      </section>

      <section>
        <h2>My reviews and ratings</h2>
        <div className="stat-grid">
          <div className="stat"><strong>{mine.length}</strong>Comments</div>
          <div className="stat"><strong>{reviewedFilms.length}</strong>Films reviewed</div>
          <div className="stat"><strong>{average}</strong>Average stars given</div>
        </div>
        {mine.length === 0 && <p className="meta">You haven’t commented yet. Open a film to write a review.</p>}
        {mine.map(({ film, comment: c }) => {
          const m = linkFor(film);
          return (
            <article key={c.id} className="comment">
              <div>
                <p className="meta">
                  {m ? <Link to={`/movies/${m.id}`}>{film.split('|')[0]}</Link> : film.split('|')[0]}{' '}
                  <span className="gold">{c.stars ? '★'.repeat(c.stars) : 'No stars'}</span> {c.date}, {c.likes.length} like(s)
                </p>
                <p>{c.text}</p>
              </div>
            </article>
          );
        })}
      </section>

      <section>
        <h2>Films I added</h2>
        {added.length === 0 && <p className="meta">None yet. Use Add movie to add one.</p>}
        <ul className="admin-list">{added.map((m) => <li key={m.id}><Link to={`/movies/${m.id}`}>{m.title}</Link> ({m.year})</li>)}</ul>
      </section>
    </div>
  );
}
