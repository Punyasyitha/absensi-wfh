import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { DataTable } from '../../components/ui/DataTable';
import type { Column } from '../../components/ui/DataTable';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Pagination } from '../../components/ui/Pagination';
import { pesanDariError } from '../../lib/api';
import { akunApi } from '../../services/akunApi';
import type { Akun, Paged } from '../../types';

export default function KaryawanPage() {
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [hasil, setHasil] = useState<Paged<Akun> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [form, setForm] = useState<'baru' | Akun | null>(null);
  const [konfirmasi, setKonfirmasi] = useState<Akun | null>(null);
  const [memproses, setMemproses] = useState(false);
  const [muatUlang, setMuatUlang] = useState(0);

  useEffect(() => {
    if (!info) return;
    const timer = setTimeout(() => setInfo(null), 3000);
    return () => clearTimeout(timer);
  }, [info]);

  useEffect(() => {
    const t = setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const muat = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setHasil(await akunApi.daftar({ search: q || undefined, page, limit: 10 }));
    } catch (e) {
      setError(pesanDariError(e));
    } finally {
      setLoading(false);
    }
  }, [q, page]);

  useEffect(() => {
    void muat();
  }, [muat, muatUlang]);

  async function nonaktifkan() {
    if (!konfirmasi) return;
    setMemproses(true);
    try {
      await akunApi.nonaktifkan(konfirmasi.id_akun);
      setInfo(`${konfirmasi.nama} dinonaktifkan`);
      setKonfirmasi(null);
      setMuatUlang((n) => n + 1);
    } catch (e) {
      setError(pesanDariError(e));
      setKonfirmasi(null);
    } finally {
      setMemproses(false);
    }
  }

  async function aktifkan(a: Akun) {
    try {
      await akunApi.aktifkan(a.id_akun);
      setInfo(`${a.nama} diaktifkan kembali`);
      setMuatUlang((n) => n + 1);
    } catch (e) {
      setError(pesanDariError(e));
    }
  }

  const kolom: Column<Akun>[] = [
    { header: 'Nama', cell: (a) => <span className="font-medium">{a.nama}</span> },
    { header: 'Email', cell: (a) => a.email },
    { header: 'Posisi', cell: (a) => a.posisi ?? '-' },
    { header: 'Departemen', cell: (a) => a.departemen ?? '-' },
    { header: 'Status', cell: (a) => (a.is_active ? <Badge tone="green">Aktif</Badge> : <Badge tone="red">Nonaktif</Badge>) },
    {
      header: 'Aksi',
      cell: (a) => (
        <div className="-ml-4 flex gap-1">
          <Button variant="ghost" onClick={() => setForm(a)}>
            Ubah
          </Button>
          {a.is_active ? (
            <Button variant="ghost" className="text-red-600" onClick={() => setKonfirmasi(a)}>
              Nonaktifkan
            </Button>
          ) : (
            <Button variant="ghost" onClick={() => void aktifkan(a)}>
              Aktifkan
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-lg font-semibold">Data Karyawan</h1>
        <Button onClick={() => setForm('baru')}>+ Tambah Karyawan</Button>
      </div>
      <Input label="Cari nama atau email" value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-sm" />
      {info && <Alert tone="success">{info}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}
      <DataTable columns={kolom} rows={hasil?.data ?? []} rowKey={(a) => a.id_akun} loading={loading} emptyText="Belum ada karyawan" />
      {hasil && <Pagination page={hasil.meta.page} totalPages={hasil.meta.total_pages} total={hasil.meta.total} onChange={setPage} />}

      {form !== null && (
        <KaryawanForm
          awal={form === 'baru' ? null : form}
          onClose={() => setForm(null)}
          onSelesai={(pesan) => {
            setForm(null);
            setInfo(pesan);
            setMuatUlang((n) => n + 1);
          }}
        />
      )}

      <Modal
        open={konfirmasi !== null}
        title="Nonaktifkan karyawan"
        onClose={() => setKonfirmasi(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setKonfirmasi(null)}>
              Batal
            </Button>
            <Button variant="danger" loading={memproses} onClick={() => void nonaktifkan()}>
              Nonaktifkan
            </Button>
          </>
        }
      >
        <p className="text-sm">
          Nonaktifkan <strong>{konfirmasi?.nama}</strong>? Karyawan tidak bisa masuk lagi, tetapi riwayat absensinya tetap tersimpan.
        </p>
      </Modal>
    </div>
  );
}

interface FormProps {
  awal: Akun | null; // null = tambah baru
  onClose: () => void;
  onSelesai: (pesan: string) => void;
}

function KaryawanForm({ awal, onClose, onSelesai }: FormProps) {
  const [nama, setNama] = useState(awal?.nama ?? '');
  const [email, setEmail] = useState(awal?.email ?? '');
  const [password, setPassword] = useState('');
  const [posisi, setPosisi] = useState(awal?.posisi ?? '');
  const [departemen, setDepartemen] = useState(awal?.departemen ?? '');
  const [galat, setGalat] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [menyimpan, setMenyimpan] = useState(false);
  const baru = awal === null;

  function validasi(): boolean {
    const g: Record<string, string> = {};
    if (!nama.trim()) g.nama = 'Nama wajib diisi';
    if (baru && !/^\S+@\S+\.\S+$/.test(email)) g.email = 'Email tidak valid';
    if (baru && password.length < 8) g.password = 'Kata sandi minimal 8 karakter';
    if (!baru && password && password.length < 8) g.password = 'Kata sandi minimal 8 karakter';
    setGalat(g);
    return Object.keys(g).length === 0;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!validasi()) return;
    setMenyimpan(true);
    try {
      if (baru) {
        await akunApi.buat({
          nama: nama.trim(),
          email: email.trim(),
          password,
          posisi: posisi.trim() || undefined,
          departemen: departemen.trim() || undefined,
        });
        onSelesai(`Karyawan ${nama.trim()} berhasil ditambahkan`);
      } else {
        await akunApi.ubah(awal.id_akun, {
          nama: nama.trim(),
          posisi: posisi.trim(),
          departemen: departemen.trim(),
          ...(password ? { password } : {}),
        });
        onSelesai(`Data ${nama.trim()} berhasil diperbarui`);
      }
    } catch (err) {
      setError(pesanDariError(err));
    } finally {
      setMenyimpan(false);
    }
  }

  return (
    <Modal open title={baru ? 'Tambah Karyawan' : 'Ubah Karyawan'} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-3" noValidate>
        {error && <Alert tone="error">{error}</Alert>}
        <Input label="Nama" value={nama} onChange={(e) => setNama(e.target.value)} error={galat.nama} />
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={galat.email}
          disabled={!baru}
          hint={baru ? undefined : 'Email tidak dapat diubah'}
        />
        <Input
          label={baru ? 'Kata sandi' : 'Kata sandi baru'}
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={galat.password}
          hint={baru ? 'Minimal 8 karakter' : 'Kosongkan jika tidak ingin mengganti'}
        />
        <Input label="Posisi" value={posisi} onChange={(e) => setPosisi(e.target.value)} />
        <Input label="Departemen" value={departemen} onChange={(e) => setDepartemen(e.target.value)} />
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" loading={menyimpan}>
            Simpan
          </Button>
        </div>
      </form>
    </Modal>
  );
}
