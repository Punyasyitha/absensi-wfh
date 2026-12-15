import { useEffect, useRef, useState } from 'react';
import { MAX_FOTO_MB } from '../config';
import { Button } from './ui/Button';
import { CameraCapture } from './CameraCapture';

const TIPE_BOLEH = ['image/jpeg', 'image/png', 'image/webp'];

interface PhotoUploadProps {
  file: File | null;
  onChange: (file: File | null) => void;
  disabled?: boolean;
}

// Komponen kustom: pilih foto dari file ATAU ambil langsung dari kamera, dengan pratinjau
export function PhotoUpload({ file, onChange, disabled = false }: PhotoUploadProps) {
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const inputFile = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function pilih(f: File | undefined) {
    if (!f) return;
    if (!TIPE_BOLEH.includes(f.type)) {
      setError('Format foto harus JPG, PNG, atau WEBP');
      onChange(null);
      return;
    }
    if (f.size > MAX_FOTO_MB * 1024 * 1024) {
      setError(`Ukuran foto maksimal ${MAX_FOTO_MB} MB`);
      onChange(null);
      return;
    }
    setError(null);
    onChange(f);
  }

  return (
    <div>
      <span className="mb-1 block text-sm font-medium text-slate-700">Foto bukti bekerja</span>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" disabled={disabled} onClick={() => inputFile.current?.click()}>
          Pilih dari file
        </Button>
        <CameraCapture onCapture={pilih} disabled={disabled} />
      </div>
      <input
        ref={inputFile}
        data-testid="input-file"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          pilih(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      {error && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          {error}
        </p>
      )}
      {preview && file && (
        <div className="mt-3 flex items-center gap-3">
          <img src={preview} alt="Pratinjau foto bukti" className="h-24 w-24 rounded-lg object-cover ring-1 ring-slate-200" />
          <div className="text-xs text-slate-600">
            <p className="font-medium">{file.name}</p>
            <p>{(file.size / 1024).toFixed(0)} KB</p>
            <button type="button" className="mt-1 text-red-600 hover:underline" onClick={() => onChange(null)}>
              Hapus foto
            </button>
          </div>
        </div>
      )}
    </div>
  );
}