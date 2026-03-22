import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '../layout/AppLayout';
import { HomePage } from '../../features/movies/pages/HomePage';
import { MoviesPage } from '../../features/movies/pages/MoviesPage';
import { MovieDetailsPage } from '../../features/movies/pages/MovieDetailsPage';
import { GenresPage } from '../../features/genres/pages/GenresPage';
import { LoginPage } from '../../features/auth/pages/LoginPage';
import { RegisterPage } from '../../features/auth/pages/RegisterPage';
import { ProfilePage } from '../../features/auth/pages/ProfilePage';
import { AdminMoviesPage } from '../../features/movies/pages/AdminMoviesPage';
import { AdminReviewsPage } from '../../features/reviews/pages/AdminReviewsPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="movies" element={<MoviesPage />} />
        <Route path="movies/:movieId" element={<MovieDetailsPage />} />
        <Route path="genres" element={<GenresPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="admin/movies" element={<AdminMoviesPage />} />
        <Route path="admin/reviews" element={<AdminReviewsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
