import { Navigate, Route, Routes } from 'react-router-dom';
import { ROUTES } from './lib/routes';
import PublicLayout from './layouts/PublicLayout';
import StudentLayout from './layouts/StudentLayout';
import AdminLayout from './layouts/AdminLayout';
import NotFound from './pages/NotFound';
import RouteGuard from './components/auth/RouteGuard';
import ConfigError from './components/ui/ConfigError';
import { AuthProvider } from './contexts/AuthContext';
import { supabaseConfig } from './lib/supabase';

import Login from './pages/public/Login';
import Signup from './pages/public/Signup';
import ForgotPassword from './pages/public/ForgotPassword';
import ResetPassword from './pages/public/ResetPassword';

import Home from './pages/student/Home';
import Learn from './pages/student/Learn';
import Category from './pages/student/Category';
import Lesson from './pages/student/Lesson';
import Combinations from './pages/student/Combinations';
import Footwork from './pages/student/Footwork';
import Train from './pages/student/Train';
import TrainingDetail from './pages/student/TrainingDetail';
import Run from './pages/student/Run';
import Progress from './pages/student/Progress';
import Favorites from './pages/student/Favorites';
import Profile from './pages/student/Profile';

import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminCategories from './pages/admin/Categories';
import AdminLessons from './pages/admin/Lessons';
import AdminExercises from './pages/admin/Exercises';
import AdminCombinations from './pages/admin/Combinations';
import AdminTrainings from './pages/admin/Trainings';
import AdminSettings from './pages/admin/Settings';

// Proteção de telas: "guest" (login/cadastro), "student" (/app) e "admin" (/admin).
// É apenas experiência de uso; as permissões reais são aplicadas pelo RLS no banco.
export default function App() {
  if (!supabaseConfig.ok) return <ConfigError reason={supabaseConfig.reason} />;

  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Navigate to={ROUTES.login} replace />} />

        <Route element={<PublicLayout />}>
          <Route element={<RouteGuard area="guest" />}>
            <Route path={ROUTES.login} element={<Login />} />
            <Route path={ROUTES.signup} element={<Signup />} />
            <Route path={ROUTES.forgotPassword} element={<ForgotPassword />} />
          </Route>
          {/* A redefinição abre com sessão temporária de recuperação, por isso fica fora do guest. */}
          <Route path={ROUTES.resetPassword} element={<ResetPassword />} />
        </Route>

        <Route element={<RouteGuard area="student" />}>
          <Route element={<StudentLayout />}>
            <Route path={ROUTES.app.home} element={<Home />} />
            <Route path={ROUTES.app.learn} element={<Learn />} />
            <Route path={ROUTES.app.category} element={<Category />} />
            <Route path={ROUTES.app.lesson} element={<Lesson />} />
            <Route path={ROUTES.app.combinations} element={<Combinations />} />
            <Route path={ROUTES.app.footwork} element={<Footwork />} />
            <Route path={ROUTES.app.train} element={<Train />} />
            <Route path={ROUTES.app.training} element={<TrainingDetail />} />
            <Route path={ROUTES.app.run} element={<Run />} />
            <Route path={ROUTES.app.progress} element={<Progress />} />
            <Route path={ROUTES.app.favorites} element={<Favorites />} />
            <Route path={ROUTES.app.profile} element={<Profile />} />
          </Route>
        </Route>

        <Route element={<RouteGuard area="admin" />}>
          <Route element={<AdminLayout />}>
            <Route path={ROUTES.admin.dashboard} element={<AdminDashboard />} />
            <Route path={ROUTES.admin.users} element={<AdminUsers />} />
            <Route path={ROUTES.admin.categories} element={<AdminCategories />} />
            <Route path={ROUTES.admin.lessons} element={<AdminLessons />} />
            <Route path={ROUTES.admin.exercises} element={<AdminExercises />} />
            <Route path={ROUTES.admin.combinations} element={<AdminCombinations />} />
            <Route path={ROUTES.admin.trainings} element={<AdminTrainings />} />
            <Route path={ROUTES.admin.settings} element={<AdminSettings />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  );
}
