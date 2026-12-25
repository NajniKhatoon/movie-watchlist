import { filmKey, getFeatured } from '../services/siteSettings';
import Carousel from '../components/Carousel';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import Row from '../components/Row';
import Spinner from '../components/Spinner';
import Tile from '../components/Tile';
import { useMovies } from '../hooks/useMovies';

export default function Home() {
  const { movies, loading, error, reload } = useMovies();

  const rows = [
    { id: 'watching', title: 'Continue watching', list: movies.filter((m) => m.status === 'watching') },
    { id: 'next', title: 'Your next watch', list: movies.filter((m) => m.status === 'to-watch') },
    { id: 'top', title: 'Your top rated', list: movies.filter((m) => m.status === 'watched').sort((x, y) => (y.rating ?? 0) - (x.rating ?? 0)) },
    { id: 'recent', title: 'Recent releases', list: movies.filter((m) => m.year >= 2019).sort((x, y) => y.year - x.year) },
    { id: 'all', title: 'All films', list: movies },
  ];
  // Newest releases first.
  const picked = getFeatured();
  const chosen = movies.filter((m) => picked.includes(filmKey(m)));
  const featuredList = chosen.length ? chosen : [...movies].sort((a, b) => b.year - a.year).slice(0, 5);

  return (
    <>
      {featuredList.length > 0 && <Carousel movies={featuredList} />}

      <div className="page wide">
        {loading && <Spinner label="Loading your list" />}
        {error && <ErrorMessage message={error} onRetry={() => void reload()} />}
        {!loading && !error && movies.length === 0 && (
          <EmptyState title="Nothing here yet">
            <p>Add a movie and it will appear on this page.</p>
          </EmptyState>
        )}
        {!loading && !error && rows.filter((r) => r.list.length > 0).map((r) => (
          <Row key={r.id} id={`row-${r.id}`} title={r.title}>
            {r.list.map((m) => (
              <Tile key={m.id} movie={m} />
            ))}
          </Row>
        ))}
      </div>
    </>
  );
}
