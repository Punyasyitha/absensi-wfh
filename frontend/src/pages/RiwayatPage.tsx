import { useCallback, useEffect, useState } from 'react';
import { FotoModal } from '../components/FotoModal';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { DataTable } from '../components/ui/DataTable';
import type { Column } from '../components/ui/DataTable';
import { StatusAbsenBadge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Pagination } from '../components/ui/Pagination';
import { formatTanggal } from '../lib/format';
import { pesanDariError } from '../lib/api';
import { absensiApi } from '../services/absensiApi';
import type { Absen, Paged } from '../types';

export default function RiwayatPage() {
  const [mulai, setMulai] = useState('');
  const [selesai, setSelesai] = useState('');
  const [page, setPage] = useState(1);
  const [hasil, setHasil] = useState<Paged<Absen> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fotoPath, setFotoPath] = useState<string | null>(null);

  const muat = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setHasil(await absensiApi.riwayatSaya({ tanggal_mulai: mulai || undefined, tanggal_selesai: selesai || undefined, page, limit: 10 }));
    } catch (e) {
      setError(pesanDariError(e));
    } finally {
      setLoading(false);
    }
  }, [mulai, selesai, page]);

  useEffect(() => {
    void muat();
  }, [muat]);

  const kolom: Column<Absen>[] = [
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
    <section className="rounded-2xl bg-white p-6 shadow-sm">
      <h1 className="mb-3 text-lg font-semibold">Riwayat Absensi Saya</h1>
      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Input label="Dari tanggal" type="date" value={mulai} onChange={(e) => { setMulai(e.target.value); setPage(1); }} />
        <Input label="Sampai tanggal" type="date" value={selesai} onChange={(e) => { setSelesai(e.target.value); setPage(1); }} />
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      <DataTable columns={kolom} rows={hasil?.data ?? []} rowKey={(a) => a.id_kehadiran} loading={loading} emptyText="Belum ada riwayat absensi" />
      {hasil && <Pagination page={hasil.meta.page} totalPages={hasil.meta.total_pages} total={hasil.meta.total} onChange={setPage} />}
      <FotoModal path={fotoPath} onClose={() => setFotoPath(null)} />
    </section>
  );
}