import { ConfigService } from '@nestjs/config';
import { resolve } from 'path';

export const EKSTENSI: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export const MIME_DARI_EKSTENSI: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

export function folderUpload(config: ConfigService): string {
  return resolve(process.cwd(), config.get<string>('UPLOAD_DIR') ?? 'uploads');
}

// Isi file yang dikirim klien (disimpan oleh multer)
export interface UploadedFoto {
  path: string;
  filename: string;
  mimetype: string;
  size: number;
}

// Cek "tanda tangan" byte awal file agar bukan sekadar file lain yang diberi ekstensi gambar
export function isiFileGambarValid(buf: Buffer): boolean {
  const jpeg = buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const png =
    buf.length >= 8 &&
    buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const webp =
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP';
  return jpeg || png || webp;
}
