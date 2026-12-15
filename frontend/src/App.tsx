import { Navigate, Route, Routes } from 'react-router';
import { Layout } from './components/layout/Layout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { rumahRole, useAuth } from './context/AuthContext';
import AbsenPage from './pages/AbsenPage';
import RiwayatPage from './pages/RiwayatPage';
import AbsensiPage from './pages/admin/AbsensiPage';
import KaryawanPage from './pages/admin/KaryawanPage';
import LoginPage from './pages/LoginPage';

function Beranda() {
  const { session } = useAuth();
  return <Navigate to={session ? rumahRole(session.akun.role) : '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <ProtectedRoute roles={['KARYAWAN']}>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/absen" element={<AbsenPage />} />
        <Route path="/riwayat" element={<RiwayatPage />} />
      </Route>
      <Route
        element={
          <ProtectedRoute roles={['ADMIN_HRD']}>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/admin/karyawan" element={<KaryawanPage />} />
        <Route path="/admin/absensi" element={<AbsensiPage />} />
      </Route>
      <Route path="*" element={<Beranda />} />
    </Routes>
  );
}
