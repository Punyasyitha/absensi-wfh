import { ATTENDANCE_URL } from '../config';
import { request, requestBlob } from '../lib/api';
import type { Absen, HariIni, Paged, StatusAbsen } from '../types';

export interface FilterAbsensi {
  tanggal_mulai?: string;
  tanggal_selesai?: string;
  id_akun?: number;
  status?: StatusAbsen;
  page?: number;
  limit?: number;
}

export const absensiApi = {
  absen(foto: File, catatan: string) {
    const form = new FormData();
    form.append('foto', foto);
    if (catatan.trim()) form.append('catatan', catatan.trim());
    return request<Absen>(ATTENDANCE_URL, '/absensi', { method: 'POST', form });
  },
  hariIni: () => request<HariIni>(ATTENDANCE_URL, '/absensi/me/hari-ini'),
  riwayatSaya: (query: FilterAbsensi) =>
    request<Paged<Absen>>(ATTENDANCE_URL, '/absensi/me', { query: { ...query } }),
  semua: (query: FilterAbsensi) =>
    request<Paged<Absen>>(ATTENDANCE_URL, '/absensi', { query: { ...query } }),
  // Foto dilindungi token, jadi diambil lewat fetch lalu dijadikan blob
  fotoBlob: (path: string) => requestBlob(ATTENDANCE_URL, path),
};
