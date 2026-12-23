import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import { useAuthStore } from '../store/authStore';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<p>Login page</p>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/secret" element={<p>Secret page</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProtectedRoute', () => {
  afterEach(() => useAuthStore.setState({ session: null }));

  it('redirects to login when signed out', () => {
    useAuthStore.setState({ session: null });
    renderAt('/secret');
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('redirects when the session has expired', () => {
    useAuthStore.setState({ session: { token: 't', user: { username: 'u', name: 'U' }, expiresAt: Date.now() - 1000 } });
    renderAt('/secret');
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('shows the page when signed in', () => {
    useAuthStore.setState({ session: { token: 't', user: { username: 'u', name: 'U' }, expiresAt: Date.now() + 60000 } });
    renderAt('/secret');
    expect(screen.getByText('Secret page')).toBeInTheDocument();
  });
});
