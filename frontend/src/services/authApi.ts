import { AUTH_URL } from '../config';
import { request } from '../lib/api';
import type { LoginResponse } from '../types';

export const authApi = {
  login: (email: string, password: string) =>
    request<LoginResponse>(AUTH_URL, '/auth/login', {
      method: 'POST',
      json: { email, password },
      auth: false,
    }),
};
