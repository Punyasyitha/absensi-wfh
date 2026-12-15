export const AUTH_URL: string =
  (import.meta.env.VITE_AUTH_URL as string | undefined) ?? 'http://localhost:3001';
export const ATTENDANCE_URL: string =
  (import.meta.env.VITE_ATTENDANCE_URL as string | undefined) ?? 'http://localhost:3002';

// Harus sama dengan batas di Attendance Service (MAX_UPLOAD_MB)
export const MAX_FOTO_MB = 2;
