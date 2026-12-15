// "2026-12-13" -> "13 Des 2026"
export function formatTanggal(tgl: string): string {
  const [y, m, d] = tgl.split('-').map(Number);
  if (!y || !m || !d) return tgl;
  return new Date(y, m - 1, d).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
