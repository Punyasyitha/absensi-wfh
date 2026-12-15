import { useEffect, useState } from 'react';
import { absensiApi } from '../services/absensiApi';

// Gambar yang dilindungi token: tag <img> biasa tidak bisa mengirim header Authorization,
// jadi foto diambil lewat fetch lalu ditampilkan sebagai blob.
export function AuthImage({ path, alt, className = '' }: { path: string; alt: string; className?: string }) {
  const [src, setSrc] = useState<string | null>(null);
  const [gagal, setGagal] = useState<string | null>(null);

  useEffect(() => {
    let dibatalkan = false;
    let url: string | null = null;
    setSrc(null);
    setGagal(null);
    absensiApi
      .fotoBlob(path)
      .then((blob) => {
        if (dibatalkan) return;
        url = URL.createObjectURL(blob);
        setSrc(url);
      })
      .catch((e: unknown) => {
        if (!dibatalkan) setGagal(e instanceof Error ? e.message : 'Foto gagal dimuat');
      });
    return () => {
      dibatalkan = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [path]);

  if (gagal) return <p className="text-sm text-red-600">{gagal}</p>;
  if (!src) return <p className="text-sm text-slate-500">Memuat foto...</p>;
  return <img src={src} alt={alt} className={className} />;
}
