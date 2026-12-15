import { AUTH_URL } from '../config';
import { request } from '../lib/api';
import type { Akun, Paged } from '../types';

export interface AkunBaru {
  nama: string;
  email: string;
  password: string;
  posisi?: string;
  departemen?: string;
}

export interface AkunUbah {
  nama?: string;
  posisi?: string;
  departemen?: string;
  password?: string;
  is_active?: boolean;
}

export const akunApi = {
  daftar: (query: { search?: string; page?: number; limit?: number }) =>
    request<Paged<Akun>>(AUTH_URL, '/akun', { query }),
  buat: (dto: AkunBaru) => request<Akun>(AUTH_URL, '/akun', { method: 'POST', json: dto }),
  ubah: (id: number, dto: AkunUbah) =>
    request<Akun>(AUTH_URL, `/akun/${id}`, { method: 'PATCH', json: dto }),
  nonaktifkan: (id: number) =>
    request<{ message: string }>(AUTH_URL, `/akun/${id}`, { method: 'DELETE' }),
  aktifkan: (id: number) =>
    request<Akun>(AUTH_URL, `/akun/${id}`, { method: 'PATCH', json: { is_active: true } }),

  // Mengambil semua karyawan (per 100) untuk memetakan id_akun -> nama di halaman monitoring
  async semua(): Promise<Akun[]> {
    const hasil: Akun[] = [];
    let page = 1;
    for (;;) {
      const res = await this.daftar({ page, limit: 100 });
      hasil.push(...res.data);
      if (page >= res.meta.total_pages) break;
      page += 1;
    }
    return hasil;
  },
};
