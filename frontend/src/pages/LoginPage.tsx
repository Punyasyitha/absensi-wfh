import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { rumahRole, useAuth } from '../context/AuthContext';
import { pesanDariError } from '../lib/api';


export default function LoginPage() {
  const { session, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
  if (!error) return;
  const timer = setTimeout(() => setError(null), 3000);
  return () => clearTimeout(timer);
  }, [error]);

  if (session) return <Navigate to={rumahRole(session.akun.role)} replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Email dan kata sandi wajib diisi');
      return;
    }
    setLoading(true);
    try {
      const akun = await login(email.trim(), password);
      navigate(rumahRole(akun.role), { replace: true });
    } catch (err) {
      setError(pesanDariError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
  <div className="flex min-h-screen items-center justify-center bg-linear-to-b from-red-600 to-white p-4">
    <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-lg ring-1 ring-slate-200">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-red-700">Absensi Karyawan WFH</h1>
        <p className="text-sm text-slate-500">Silahkan masuk untuk melanjutkan</p>
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      <Input label="Email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Input
        label="Kata sandi"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <Button type="submit" loading={loading} className="w-full !bg-red-600 !text-white hover:!bg-red-700">
        Masuk
      </Button>
    </form>
  </div>
);
}
