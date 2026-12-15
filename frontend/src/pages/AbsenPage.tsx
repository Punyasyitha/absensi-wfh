import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { PhotoUpload } from '../components/PhotoUpload';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { StatusAbsenBadge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { pesanDariError } from '../lib/api';
import { absensiApi } from '../services/absensiApi';
import type { HariIni } from '../types';

export default function AbsenPage() {
  const [hariIni, setHariIni] = useState<HariIni | null>(null);
  const [foto, setFoto] = useState<File | null>(null);
  const [catatan, setCatatan] = useState('');
  const [mengirim, setMengirim] = useState(false);
  const [pesan, setPesan] = useState<{ tone: 'success' | 'error'; teks: string } | null>(null);
  const [muatUlang, setMuatUlang] = useState(0);

  useEffect(() => {
  if (!pesan) return;
  const timer = setTimeout(() => setPesan(null), 3000);
  return () => clearTimeout(timer);
  }, [pesan]);

  useEffect(() => {
    absensiApi
      .hariIni()
      .then(setHariIni)
      .catch((e: unknown) => setPesan({ tone: 'error', teks: pesanDariError(e) }));
  }, [muatUlang]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setPesan(null);
    if (!foto) {
      setPesan({ tone: 'error', teks: 'Pilih foto bukti terlebih dahulu' });
      return;
    }
    setMengirim(true);
    try {
      const hasil = await absensiApi.absen(foto, catatan);
      setPesan({
        tone: 'success',
        teks: `Absen berhasil dicatat pukul ${hasil.jam_absensi_wib} WIB (${hasil.status === 'ON_TIME' ? 'tepat waktu' : 'terlambat'}).`,
      });
      setFoto(null);
      setCatatan('');
      setMuatUlang((n) => n + 1);
    } catch (err) {
      setPesan({ tone: 'error', teks: pesanDariError(err) });
    } finally {
      setMengirim(false);
    }
  }

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h1 className="text-lg font-semibold">Absen Hari Ini</h1>
      {hariIni?.sudah_absen && hariIni.data ? (
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <span>Anda sudah absen pukul</span>
          <strong>{hariIni.data.jam_absensi_wib} WIB</strong>
          <StatusAbsenBadge status={hariIni.data.status} />
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-3 space-y-4">
          <p className="text-sm text-slate-500">
            Tanggal dan jam dicatat otomatis oleh server saat Anda menekan tombol absen.
          </p>
          <PhotoUpload file={foto} onChange={setFoto} disabled={mengirim} />
          <Input
            label="Catatan (opsional)"
            maxLength={255}
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            disabled={mengirim}
          />
          <Button type="submit" loading={mengirim}>
            Absen Sekarang
          </Button>
        </form>
      )}
      {pesan && (
        <div className="mt-4">
          <Alert tone={pesan.tone}>{pesan.teks}</Alert>
        </div>
      )}
    </section>
  );
}