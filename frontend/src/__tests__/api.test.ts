import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, buildUrl, configureApi, pesanError, request } from '../lib/api';

afterEach(() => configureApi({ getToken: () => null, onUnauthorized: () => undefined }));

describe('pesanError', () => {
  it('menggabungkan pesan berupa array (validasi NestJS)', () => {
    expect(pesanError({ message: ['email must be an email', 'password terlalu pendek'] }, 'x')).toBe(
      'email must be an email, password terlalu pendek',
    );
  });
  it('memakai pesan string', () => {
    expect(pesanError({ message: 'Email atau password salah' }, 'x')).toBe('Email atau password salah');
  });
  it('memakai fallback jika tidak ada pesan', () => {
    expect(pesanError(null, 'cadangan')).toBe('cadangan');
  });
});

describe('buildUrl', () => {
  it('melewati parameter kosong', () => {
    const url = buildUrl('http://x.test', '/akun', { page: 2, search: '', status: undefined });
    expect(url).toBe('http://x.test/akun?page=2');
  });
});

describe('request', () => {
  it('menyertakan token dan memanggil onUnauthorized saat 401', async () => {
    const onUnauthorized = vi.fn();
    configureApi({ getToken: () => 'TOKEN123', onUnauthorized });
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: 'Unauthorized' }), { status: 401 }),
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(request('http://x.test', '/akun')).rejects.toMatchObject({ status: 401 });
    const headers = fetchMock.mock.calls[0][1].headers as Record<string, string>;
    expect(headers.Authorization).toBe('Bearer TOKEN123');
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it('tidak mengirim token dan tidak logout paksa jika auth:false (login)', async () => {
    const onUnauthorized = vi.fn();
    configureApi({ getToken: () => 'TOKEN123', onUnauthorized });
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: 'Email atau password salah' }), { status: 401 }),
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(request('http://x.test', '/auth/login', { method: 'POST', json: {}, auth: false })).rejects.toThrow(
      'Email atau password salah',
    );
    const headers = fetchMock.mock.calls[0][1].headers as Record<string, string>;
    expect(headers.Authorization).toBeUndefined();
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('memberi pesan jelas saat server tidak terjangkau', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const err = await request('http://x.test', '/akun').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).status).toBe(0);
    expect((err as ApiError).message).toMatch(/tidak dapat terhubung/i);
  });
});
