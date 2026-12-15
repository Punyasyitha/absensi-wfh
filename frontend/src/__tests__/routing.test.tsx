import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ProtectedRoute } from '../components/layout/ProtectedRoute';
import { AuthProvider } from '../context/AuthContext';
import LoginPage from '../pages/LoginPage';

function aplikasi(awal: string) {
  return render(
    <MemoryRouter initialEntries={[awal]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/absen" element={<ProtectedRoute roles={['KARYAWAN']}><p>Halaman Karyawan</p></ProtectedRoute>} />
          <Route path="/admin/karyawan" element={<ProtectedRoute roles={['ADMIN_HRD']}><p>Halaman Admin</p></ProtectedRoute>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

const sesi = (role: 'KARYAWAN' | 'ADMIN_HRD') =>
  localStorage.setItem(
    'absensi.auth',
    JSON.stringify({ token: 't', akun: { id_akun: 1, nama: 'Uji', email: 'u@p.com', role } }),
  );

describe('ProtectedRoute', () => {
  it('mengarahkan pengguna yang belum login ke halaman login', () => {
    aplikasi('/absen');
    expect(screen.getByRole('button', { name: 'Masuk' })).toBeInTheDocument();
  });

  it('karyawan tidak bisa membuka halaman admin (dialihkan ke halamannya)', () => {
    sesi('KARYAWAN');
    aplikasi('/admin/karyawan');
    expect(screen.getByText('Halaman Karyawan')).toBeInTheDocument();
    expect(screen.queryByText('Halaman Admin')).not.toBeInTheDocument();
  });

  it('admin tidak bisa membuka halaman karyawan', () => {
    sesi('ADMIN_HRD');
    aplikasi('/absen');
    expect(screen.getByText('Halaman Admin')).toBeInTheDocument();
  });
});

describe('LoginPage', () => {
  it('login admin berhasil: token tersimpan dan diarahkan ke halaman admin', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ access_token: 'JWT', akun: { id_akun: 1, nama: 'Admin', email: 'a@p.com', role: 'ADMIN_HRD' } }),
        { status: 200 },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);
    aplikasi('/login');
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Email'), 'a@p.com');
    await user.type(screen.getByLabelText('Kata sandi'), 'Rahasia123');
    await user.click(screen.getByRole('button', { name: 'Masuk' }));

    expect(await screen.findByText('Halaman Admin')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('absensi.auth')!).token).toBe('JWT');
  });

  it('menampilkan pesan dari server saat login gagal', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: 'Email atau password salah' }), { status: 401 })),
    );
    aplikasi('/login');
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Email'), 'a@p.com');
    await user.type(screen.getByLabelText('Kata sandi'), 'salah');
    await user.click(screen.getByRole('button', { name: 'Masuk' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email atau password salah');
    expect(localStorage.getItem('absensi.auth')).toBeNull();
  });

  it('tidak mengirim request jika form kosong', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    aplikasi('/login');
    await userEvent.setup().click(screen.getByRole('button', { name: 'Masuk' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/wajib diisi/);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
