import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import MovieDetails from './pages/MovieDetails';
import MovieFormPage from './pages/MovieFormPage';
import Info from './pages/Info';
import SignUp from './pages/SignUp';
import Dashboard from './pages/Dashboard';
import Movies from './pages/Movies';
import NotFound from './pages/NotFound';

// HashRouter keeps routes working on GitHub Pages, which cannot rewrite URLs.
export default function App() {
  return (
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<SignUp />} />
          <Route path="info/:page" element={<Info />} />
          <Route element={<ProtectedRoute />}>
            <Route path="movies" element={<Movies />} />
            <Route path="movies/:id" element={<MovieDetails />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="admin" element={<Navigate to="/dashboard" replace />} />
            <Route path="movies/new" element={<MovieFormPage />} />
            <Route path="movies/:id/edit" element={<MovieFormPage />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
