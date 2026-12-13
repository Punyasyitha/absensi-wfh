export interface WaktuLokal {
  tanggal: string; // YYYY-MM-DD
  jam: number;
  menit: number;
  detik: number;
  jamTampil: string; // HH:mm:ss
}

// Mengubah satu momen waktu (UTC) menjadi tanggal & jam di zona waktu tertentu (default WIB)
export function waktuLokal(date: Date, timeZone: string): WaktuLokal {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  const jam = Number(get('hour'));
  const menit = Number(get('minute'));
  const detik = Number(get('second'));
  const dua = (n: number) => String(n).padStart(2, '0');
  return {
    tanggal: `${get('year')}-${get('month')}-${get('day')}`,
    jam,
    menit,
    detik,
    jamTampil: `${dua(jam)}:${dua(menit)}:${dua(detik)}`,
  };
}

// "09:00" -> 540 (menit sejak tengah malam)
export function jamKeMenit(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
}
