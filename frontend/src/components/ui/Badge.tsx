import type { StatusAbsen } from '../../types';

type Tone = 'green' | 'amber' | 'red' | 'slate' | 'indigo';

const warna: Record<Tone, string> = {
  green: 'bg-green-100 text-green-800',
  amber: 'bg-amber-100 text-amber-800',
  red: 'bg-red-100 text-red-800',
  slate: 'bg-slate-100 text-slate-700',
  indigo: 'bg-indigo-100 text-indigo-800',
};

export function Badge({ tone = 'slate', children }: { tone?: Tone; children: string }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${warna[tone]}`}>
      {children}
    </span>
  );
}

export function StatusAbsenBadge({ status }: { status: StatusAbsen }) {
  return status === 'ON_TIME' ? (
    <Badge tone="green">Tepat waktu</Badge>
  ) : (
    <Badge tone="amber">Terlambat</Badge>
  );
}
