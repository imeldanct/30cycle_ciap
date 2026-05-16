/**
 * Centralized API client for the CIAP backend.
 *
 * Features:
 * - Auto-attaches Authorization Bearer token
 * - On 401 → attempts silent token refresh → retries once
 * - On refresh failure → clears tokens + redirects to /auth/login
 */

import { getAccessToken, getRefreshToken, saveTokens, clearTokens } from './auth';
import type { ApiResponse, AuthTokens } from '@/src/features/auth/auth.types';

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';

// ─── Internal fetch wrapper ───────────────────────────────────────────────────

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface RequestOptions {
  body?: unknown;
  params?: Record<string, string | number | undefined>;
  /** Skip the Authorization header (login, register, refresh) */
  skipAuth?: boolean;
}

async function request<T>(
  method: Method,
  path: string,
  opts: RequestOptions = {},
  isRetry = false
): Promise<ApiResponse<T>> {
  const { body, params, skipAuth } = opts;

  // Build query string
  let url = `${BASE_URL}${path}`;
  if (params) {
    const qs = Object.entries(params)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
      .join('&');
    if (qs) url += `?${qs}`;
  }

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  if (!skipAuth) {
    const token = getAccessToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  // Handle 401: try to refresh and retry once
  if (res.status === 401 && !isRetry && !skipAuth) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      return request<T>(method, path, opts, true);
    } else {
      clearTokens();
      if (typeof window !== 'undefined') {
        window.location.href = '/auth/login';
      }
      return { success: false, error: 'UNAUTHORIZED', message: 'Session expired', statusCode: 401 };
    }
  }

  const json = await res.json().catch(() => ({
    success: false,
    error: 'PARSE_ERROR',
    message: 'Invalid response from server',
    statusCode: res.status,
  }));

  return json as ApiResponse<T>;
}

// ─── Token refresh ────────────────────────────────────────────────────────────

async function tryRefresh(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;

  try {
    const res = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });

    if (!res.ok) return false;

    const json = (await res.json()) as ApiResponse<AuthTokens>;
    if (json.success) {
      saveTokens(json.data.accessToken, json.data.refreshToken);
      return true;
    }
  } catch {
    // network error — fall through
  }
  return false;
}

// ─── Public API helpers ───────────────────────────────────────────────────────

export const apiClient = {
  get<T>(path: string, opts?: Omit<RequestOptions, 'body'>) {
    return request<T>('GET', path, opts);
  },
  post<T>(path: string, body?: unknown, opts?: Omit<RequestOptions, 'body'>) {
    return request<T>('POST', path, { ...opts, body });
  },
  put<T>(path: string, body?: unknown, opts?: Omit<RequestOptions, 'body'>) {
    return request<T>('PUT', path, { ...opts, body });
  },
  patch<T>(path: string, body?: unknown, opts?: Omit<RequestOptions, 'body'>) {
    return request<T>('PATCH', path, { ...opts, body });
  },
  delete<T>(path: string, body?: unknown, opts?: Omit<RequestOptions, 'body'>) {
    return request<T>('DELETE', path, { ...opts, body });
  },
};
