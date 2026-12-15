import { useEffect, useRef, useState } from 'react';
import { Button } from './ui/Button';

interface Props {
  onCapture: (file: File) => void;
  disabled?: boolean;
}

export function CameraCapture({ onCapture, disabled = false }: Props) {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fallbackRef = useRef<HTMLInputElement>(null);

  // Kamera hanya menyala selama panel terbuka
  useEffect(() => {
    if (!open) return;
    let stream: MediaStream | null = null;
    let batal = false;

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'user' }, audio: false })
      .then((s) => {
        if (batal) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        if (videoRef.current) videoRef.current.srcObject = s;
      })
      .catch(() => {
        if (batal) return;
        setError('Kamera tidak bisa dibuka. Izinkan akses kamera di browser, atau pilih foto dari file.');
        setOpen(false);
      });

    return () => {
      batal = true;
      setReady(false);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [open]);

  function bukaKamera() {
    setError(null);
    // getUserMedia hanya tersedia di HTTPS atau localhost
    if (!navigator.mediaDevices?.getUserMedia) {
      fallbackRef.current?.click();
      return;
    }
    setOpen(true);
  }

  function jepret() {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        onCapture(new File([blob], `absen-${Date.now()}.jpg`, { type: 'image/jpeg' }));
        setOpen(false);
      },
      'image/jpeg',
      0.85,
    );
  }

  return (
    <>
      <Button variant="secondary" disabled={disabled} onClick={bukaKamera}>
        Ambil dari kamera
      </Button>

      <input
        ref={fallbackRef}
        data-testid="input-kamera"
        type="file"
        accept="image/*"
        capture="user"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onCapture(file);
          e.target.value = '';
        }}
      />

      {error && <p className="w-full text-sm text-red-600">{error}</p>}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg space-y-3 rounded-2xl bg-white p-4">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              onLoadedMetadata={() => setReady(true)}
              className="w-full rounded-lg bg-black"
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setOpen(false)}>
                Batal
              </Button>
              <Button onClick={jepret} disabled={!ready}>
                Jepret foto
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}