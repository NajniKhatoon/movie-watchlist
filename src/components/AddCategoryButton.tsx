import { useState, type FormEvent } from 'react';
import { useIsAdmin } from '../hooks/useIsAdmin';
import { logActivity } from '../services/activityLog';
import { addCategory } from '../services/categories';

/** Admin-only button that opens a small form for adding a film category. */
export default function AddCategoryButton() {
  const isAdmin = useIsAdmin();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState<string | null>(null);
  if (!isAdmin) return null;

  function submit(e: FormEvent) {
    e.preventDefault();
    const problem = addCategory(name);
    if (problem) {
      setError(problem);
      return;
    }
    logActivity('admin', 'added category', name.trim());
    setAdded(name.trim());
    setName('');
    setError(null);
    setOpen(false);
  }

  return (
    <div className="add-category">
      <button type="button" className="btn" aria-expanded={open} onClick={() => { setOpen(!open); setAdded(null); }}>
        Add category
      </button>
      {open && (
        <form className="inline-form" onSubmit={submit} noValidate>
          <label htmlFor="category-name">Category name</label>
          <input id="category-name" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} aria-invalid={Boolean(error)} autoFocus />
          <button type="submit" className="btn btn-primary">Add</button>
          <button type="button" className="btn" onClick={() => { setOpen(false); setError(null); }}>Cancel</button>
          {error && <p className="field-error" role="alert">{error}</p>}
        </form>
      )}
      {added && <p className="success" role="status">Added “{added}”.</p>}
    </div>
  );
}
