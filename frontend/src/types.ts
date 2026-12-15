export type Role = 'KARYAWAN' | 'ADMIN_HRD';
export type StatusAbsen = 'ON_TIME' | 'LATE';

export interface AkunRingkas {
  id_akun: number;
  nama: string;
  email: string;
  role: Role;
}

export interface Akun extends AkunRingkas {
  posisi: string | null;
  departemen: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoginResponse {
  access_token: string;
  akun: AkunRingkas;
}

export interface Absen {
  id_kehadiran: number;
  id_akun: number;
  tgl_absensi: string; // YYYY-MM-DD (WIB)
  waktu_absensi: string; // ISO UTC
  status: StatusAbsen;
  bukti_foto: string;
  catatan: string | null;
  created_at: string;
  jam_absensi_wib: string; // HH:mm:ss
  foto_url: string; // /absensi/{id}/foto
}

export interface HariIni {
  tanggal: string;
  sudah_absen: boolean;
  data: Absen | null;
}

export interface Paged<T> {
  data: T[];
  meta: { total: number; page: number; limit: number; total_pages: number };
}
