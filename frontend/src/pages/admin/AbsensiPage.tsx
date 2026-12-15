import { useCallback, useEffect, useMemo, useState } from 'react';
import { FotoModal } from '../../components/FotoModal';
import { Alert } from '../../components/ui/Alert';
import { StatusAbsenBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import type { Column } from '../../components/ui/DataTable';
import { Input } from '../../components/ui/Input';
import { Pagination } from '../../components/ui/Pagination';
import { Select } from '../../components/ui/Select';
import { formatTanggal } from '../../lib/format';
import { pesanDariError } from '../../lib/api';
import { absensiApi } from '../../services/absensiApi';
import { akunApi } from '../../services/akunApi';
import type { Absen, Akun, Paged, StatusAbsen } from '../../types';

// Monitoring: hanya melihat (view-only), tidak ada tombol ubah atau hapus
export default function AbsensiPage() {
  const [karyawan, setKaryawan] = useState<Akun[]>([]);
  const [mulai, setMulai] = useState('');
  const [selesai, setSelesai] = useState('');
  const [idAkun, setIdAkun] = useState('');
  const [status, setStatus] = useState<'' | StatusAbsen>('');
  const [page, setPage] = useState(1);
  const [hasil, setHasil] = useState<Paged<Absen> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fotoPath, setFotoPath] = useState<string | null>(null);

  // Attendance Service hanya menyimpan id_akun, nama diambil dari Auth Service lalu digabungkan di sini
  useEffect(() => {
    akunApi
      .semua()
      .then(setKaryawan)
      .catch((e: unknown) => setError(pesanDariError(e)));
  }, []);

  const namaById = useMemo(() => new Map(karyawan.map((k) => [k.id_akun, k.nama])), [karyawan]);

  const muat = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setHasil(
        await absensiApi.semua({
          tanggal_mulai: mulai || undefined,
          tanggal_selesai: selesai || undefined,
          id_akun: idAkun ? Number(idAkun) : undefined,
          status: status || undefined,
          page,
          limit: 10,
        }),
      );
    } catch (e) {
      setError(pesanDariError(e));
    } finally {
      setLoading(false);
    }
  }, [mulai, selesai, idAkun, status, page]);

  useEffect(() => {
    void muat();
  }, [muat]);

  const ubahFilter = (fn: () => void) => {
    fn();
    setPage(1);
  };

  const kolom: Column<Absen>[] = [
    { header: 'Karyawan', cell: (a) => <span className="font-medium">{namaById.get(a.id_akun) ?? `Akun #${a.id_akun}`}</span> },
    { header: 'Tanggal', cell: (a) => formatTanggal(a.tgl_absensi) },
    { header: 'Jam (WIB)', cell: (a) => a.jam_absensi_wib },
    { header: 'Status', cell: (a) => <StatusAbsenBadge status={a.status} /> },
    { header: 'Catatan', cell: (a) => a.catatan ?? '-' },
    {
      header: 'Foto',
      cell: (a) => (
        <Button variant="ghost" className="-ml-4" onClick={() => setFotoPath(a.foto_url)}>
          Lihat
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
      <div>
        <h1 className="text-lg font-semibold">Monitoring Absensi</h1>
        <p className="text-sm text-slate-500">Hanya lihat (view-only). Data absensi tidak dapat diubah atau dihapus.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Input label="Dari tanggal" type="date" value={mulai} onChange={(e) => ubahFilter(() => setMulai(e.target.value))} />
        <Input label="Sampai tanggal" type="date" value={selesai} onChange={(e) => ubahFilter(() => setSelesai(e.target.value))} />
        <Select label="Karyawan" value={idAkun} onChange={(e) => ubahFilter(() => setIdAkun(e.target.value))}>
          <option value="">Semua karyawan</option>
          {karyawan.map((k) => (
            <option key={k.id_akun} value={k.id_akun}>
              {k.nama}
            </option>
          ))}
        </Select>
        <Select label="Status" value={status} onChange={(e) => ubahFilter(() => setStatus(e.target.value as '' | StatusAbsen))}>
          <option value="">Semua status</option>
          <option value="ON_TIME">Tepat waktu</option>
          <option value="LATE">Terlambat</option>
        </Select>
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      <DataTable columns={kolom} rows={hasil?.data ?? []} rowKey={(a) => a.id_kehadiran} loading={loading} emptyText="Tidak ada data absensi" />
      {hasil && <Pagination page={hasil.meta.page} totalPages={hasil.meta.total_pages} total={hasil.meta.total} onChange={setPage} />}
      <FotoModal path={fotoPath} onClose={() => setFotoPath(null)} />
    </div>
  );
}
