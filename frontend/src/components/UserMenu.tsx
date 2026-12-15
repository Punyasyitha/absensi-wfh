import { useEffect, useRef, useState } from 'react';

interface UserMenuProps {
  nama: string;
  peran: string;
}

// Avatar bulat (inisial nama) yang membuka dropdown berisi nama dan peran
export function UserMenu({ nama, peran }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inisial = nama.trim().charAt(0).toUpperCase() || '?';

  useEffect(() => {
    if (!open) return;
    function klikLuar(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function tekanEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', klikLuar);
    document.addEventListener('keydown', tekanEsc);
    return () => {
      document.removeEventListener('mousedown', klikLuar);
      document.removeEventListener('keydown', tekanEsc);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Menu pengguna"
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white text-base font-semibold text-red-700 shadow-sm ring-2 ring-white/60 hover:ring-white focus-visible:outline-2 focus-visible:outline-white"
      >
        {inisial}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-52 rounded-xl bg-white p-4 shadow-lg ring-1 ring-slate-200"
        >
          <p className="truncate text-sm font-semibold text-slate-800">{nama}</p>
          <p className="text-xs text-slate-500">{peran}</p>
        </div>
      )}
    </div>
  );
}