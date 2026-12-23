import { useScreenTime } from '../hooks/useScreenTime';
import Footer from './Footer';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { isSessionValid } from '../services/authService';
import { useAuthStore } from '../store/authStore';

export default function Layout() {
  const session = useAuthStore((s) => s.session);
  const signOut = useAuthStore((s) => s.signOut);
  const navigate = useNavigate();
  const signedIn = isSessionValid(session);
  useScreenTime(signedIn ? session?.user.username : undefined);

  function handleSignOut() {
    signOut();
    navigate('/login');
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <Link to="/" className="brand">
          Reel List
        </Link>
        <nav aria-label="Main">
          <NavLink to="/" end>
            Home
          </NavLink>
          {signedIn && <NavLink to="/movies">My movies</NavLink>}
          {signedIn && <NavLink to="/dashboard">Dashboard</NavLink>}
          {signedIn && <NavLink to="/movies/new">Add movie</NavLink>}
          {signedIn ? (
            <button type="button" className="link-button" onClick={handleSignOut}>
              Sign out ({session.user.name})
            </button>
          ) : (
            <NavLink to="/login">Login</NavLink>
          )}
        </nav>
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer signedIn={signedIn} />
    </>
  );
}
