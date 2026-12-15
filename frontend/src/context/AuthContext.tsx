import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { configureApi } from '../lib/api';
import { authApi } from '../services/authApi';
import type { AkunRingkas, Role } from '../types';

const KEY = 'absensi.auth';

export interface Session {
  token: string;
  akun: AkunRingkas;
}

interface AuthValue {
  session: Session | null;
  login: (email: string, password: string) => Promise<AkunRingkas>;
  logout: () => void;
}

function bacaSesi(): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

// Halaman awal setiap role
export function rumahRole(role: Role): string {
  return role === 'ADMIN_HRD' ? '/admin/karyawan' : '/absen';
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(bacaSesi);
  const sessionRef = useRef(session);
  sessionRef.current = session;

  const logout = useCallback(() => {
    localStorage.removeItem(KEY);
    setSession(null);
  }, []);

  useEffect(() => {
    configureApi({ getToken: () => sessionRef.current?.token ?? null, onUnauthorized: logout });
  }, [logout]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    const baru: Session = { token: res.access_token, akun: res.akun };
    localStorage.setItem(KEY, JSON.stringify(baru));
    sessionRef.current = baru;
    setSession(baru);
    return res.akun;
  }, []);

  const value = useMemo(() => ({ session, login, logout }), [session, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
}
