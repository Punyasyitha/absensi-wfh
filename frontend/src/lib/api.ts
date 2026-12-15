export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

type Query = Record<string, string | number | boolean | null | undefined>;

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  query?: Query;
  json?: unknown;
  form?: FormData;
  /** false = jangan kirim token (mis. saat login) */
  auth?: boolean;
}

let getToken: () => string | null = () => null;
let onUnauthorized: () => void = () => undefined;

// Dipanggil oleh AuthProvider supaya api.ts tidak bergantung pada React
export function configureApi(cfg: { getToken: () => string | null; onUnauthorized: () => void }) {
  getToken = cfg.getToken;
  onUnauthorized = cfg.onUnauthorized;
}

export function buildUrl(base: string, path: string, query?: Query): string {
  const url = new URL(path, base);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
    }
  }
  return url.toString();
}

// NestJS mengirim { message: string | string[] }
export function pesanError(body: unknown, fallback: string): string {
  if (body && typeof body === 'object' && 'message' in body) {
    const m = (body as { message: unknown }).message;
    if (Array.isArray(m)) return m.join(', ');
    if (typeof m === 'string') return m;
  }
  return fallback;
}

async function kirim(base: string, path: string, opts: RequestOptions): Promise<Response> {
  const headers: Record<string, string> = {};
  const token = opts.auth === false ? null : getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let body: BodyInit | undefined;
  if (opts.form) {
    body = opts.form; // browser mengatur Content-Type multipart sendiri
  } else if (opts.json !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(opts.json);
  }

  let res: Response;
  try {
    res = await fetch(buildUrl(base, path, opts.query), {
      method: opts.method ?? 'GET',
      headers,
      body,
    });
  } catch {
    throw new ApiError('Tidak dapat terhubung ke server. Pastikan service back-end berjalan.', 0);
  }

  if (!res.ok) {
    let data: unknown = null;
    try {
      data = await res.json();
    } catch {
      /* respons bukan JSON */
    }
    if (res.status === 401 && token) onUnauthorized(); // sesi habis / akun nonaktif
    const fallback = res.status === 413 ? 'Ukuran file melebihi batas' : `Permintaan gagal (${res.status})`;
    throw new ApiError(pesanError(data, fallback), res.status);
  }
  return res;
}

export async function request<T>(base: string, path: string, opts: RequestOptions = {}): Promise<T> {
  const res = await kirim(base, path, opts);
  return (await res.json()) as T;
}

export async function requestBlob(base: string, path: string): Promise<Blob> {
  const res = await kirim(base, path, {});
  return res.blob();
}

export function pesanDariError(e: unknown): string {
  return e instanceof Error ? e.message : 'Terjadi kesalahan';
}
