import type { ReactNode } from 'react';

type Tone = 'success' | 'error' | 'info';

const gaya: Record<Tone, string> = {
  success: 'border-green-300 bg-green-50 text-green-800',
  error: 'border-red-300 bg-red-50 text-red-800',
  info: 'border-indigo-300 bg-indigo-50 text-indigo-800',
};

export function Alert({ tone = 'info', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-lg border px-4 py-3 text-sm ${gaya[tone]}`}>
      {children}
    </div>
  );
}
