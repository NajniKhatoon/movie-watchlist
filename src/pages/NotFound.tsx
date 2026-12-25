import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';

export default function NotFound() {
  return (
    <div className="page">
      <EmptyState title="Page not found">
        <p>The page you asked for does not exist.</p>
        <Link className="btn btn-primary" to="/">Go to the home page</Link>
      </EmptyState>
    </div>
  );
}
