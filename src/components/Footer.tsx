import { Link } from 'react-router-dom';

export default function Footer({ signedIn }: { signedIn: boolean }) {
  return (
    <footer className="site-footer">
      <nav className="footer-top" aria-label="Footer">
        <Link to="/info/about">About</Link>
        <Link to="/info/help">Help</Link>
        <Link to="/info/contact">Contact</Link>
      </nav>
      <p>© Reel List. A coursework demo. Posters from <a href="https://www.wikipedia.org">Wikipedia</a>.</p>
      <p><Link to="/info/privacy">Privacy notice</Link> • <Link to="/info/terms">Terms of use</Link></p>
      {!signedIn && (
        <div className="promo">
          <strong>Keeping track of films?</strong>
          <Link className="btn btn-primary" to="/signup">Sign up</Link>
        </div>
      )}
    </footer>
  );
}
