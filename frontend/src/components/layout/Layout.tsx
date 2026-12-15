import type { ReactNode } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { UserMenu } from '../UserMenu';

interface Menu {
  to: string;
  label: string;
  ikon: ReactNode;
}

function Ikon({ children }: { children: ReactNode }) {
  return (
    <svg
      className="h-6 w-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const menuKaryawan: Menu[] = [
  {
    to: '/absen',
    label: 'Absen',
    ikon: (
      <Ikon>
        <circle cx="12" cy="12" r="9" />
        <path d="M8 12.5l2.7 2.7L16 9.5" />
      </Ikon>
    ),
  },
  {
    to: '/riwayat',
    label: 'Riwayat Absensi',
    ikon: (
      <Ikon>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </Ikon>
    ),
  },
];

const menuAdmin: Menu[] = [
  {
    to: '/admin/karyawan',
    label: 'Data Karyawan',
    ikon: (
      <Ikon>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
        <path d="M16 4.7a3.5 3.5 0 010 6.6M18 14.3c2.2.7 3.5 2.6 3.5 5.7" />
      </Ikon>
    ),
  },
  {
    to: '/admin/absensi',
    label: 'Monitoring Absensi',
    ikon: (
      <Ikon>
        <rect x="5" y="4" width="14" height="17" rx="2" />
        <path d="M9 9h6M9 13h6M9 17h3" />
      </Ikon>
    ),
  },
];

// Menu di bilah atas (layar lebar)
const linkAtas = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-1.5 text-sm font-medium ${
    isActive ? 'bg-white/30 text-white' : 'text-white/80 hover:bg-white/20 hover:text-white'
  }`;

// Menu di bilah bawah (HP)
const linkBawah = ({ isActive }: { isActive: boolean }) =>
  `flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-medium ${
    isActive ? 'text-red-700' : 'text-slate-700'
  }`;

export function Layout() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  if (!session) return null;
  const admin = session.akun.role === 'ADMIN_HRD';
  const menu = admin ? menuAdmin : menuKaryawan;
  const peran = admin ? 'Admin HRD' : 'Karyawan';

  function keluar() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-linear-to-b from-red-600 to-white">
      <header className="sticky top-0 z-40 border-b border-white/30 bg-white/20 text-white backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-4">
            <span className="truncate text-base font-bold text-white">Absensi Karyawan WFH</span>
            <nav className="hidden gap-1 md:flex" aria-label="Navigasi utama">
              {menu.map((m) => (
                <NavLink key={m.to} to={m.to} className={linkAtas}>
                  {m.label}
                </NavLink>
              ))}
            </nav>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <UserMenu nama={session.akun.nama} peran={peran} />
            <Button
              variant="secondary"
              aria-label="Keluar"
              className="!border-white/50 !bg-white/20 !px-3 !text-white hover:!bg-white/30"
              onClick={keluar}
            >
              <svg
                className="h-5 w-5 sm:hidden"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 4H6a2 2 0 00-2 2v12a2 2 0 002 2h3" />
                <path d="M16 8l4 4-4 4M20 12H9" />
              </svg>
              <span className="hidden sm:inline">Keluar</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 pb-28 md:pb-6">
        <Outlet />
      </main>

      <nav
        aria-label="Navigasi utama"
        className="fixed inset-x-0 bottom-0 z-40 flex border-t border-white/40 bg-white/20 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        {menu.map((m) => (
          <NavLink key={m.to} to={m.to} className={linkBawah}>
            {m.ikon}
            {m.label}
          </NavLink>
        ))}
      </nav>

    </div>
  );
}