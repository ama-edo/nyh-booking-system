/**
 * API Client — Phase 4.5 Frontend Service Layer Integration
 *
 * Single axios instance used by every service in src/services.
 *
 *   Component → Hook (React Query) → Service → apiClient → Laravel API
 *
 * Responsibilities:
 *   - Base URL from VITE_API_URL
 *   - JSON headers
 *   - Attach Sanctum Bearer token (from localStorage)
 *   - Normalize errors into ApiError (status + Laravel validation errors)
 *   - Global 401 handling → clear token and notify listeners (AdminAuthContext)
 *
 * The Laravel backend wraps payloads as `{ data, message }`.
 * Use `apiGet / apiPost / apiPut / apiPatch / apiDelete` to receive the
 * unwrapped `data` directly.
 */

import axios, { AxiosError, type AxiosRequestConfig } from 'axios';
import { clearAuthToken, getAuthToken } from '@/lib/tokenStorage';

// ---- Config ----

export const API_BASE_URL: string =
  (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:8000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 30_000,
});

// ---- Error Type ----

export type ValidationErrors = Record<string, string[]>;

export class ApiError extends Error {
  readonly status: number;
  readonly errors: ValidationErrors | undefined;

  constructor(message: string, status: number, errors?: ValidationErrors) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }

  /** First validation message for a field, if any. */
  fieldError(field: string): string | undefined {
    return this.errors?.[field]?.[0];
  }
}

interface LaravelErrorBody {
  message?: string;
  errors?: ValidationErrors;
}

/** Envelope returned by the Laravel API. */
export interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

// ---- Unauthorized listeners ----

type UnauthorizedListener = () => void;
const unauthorizedListeners = new Set<UnauthorizedListener>();

/** Subscribe to 401 responses (used by AdminAuthContext to reset session). */
export function onUnauthorized(listener: UnauthorizedListener): () => void {
  unauthorizedListeners.add(listener);
  return () => {
    unauthorizedListeners.delete(listener);
  };
}

// ---- Interceptors ----

apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<LaravelErrorBody>) => {
    if (!error.response) {
      return Promise.reject(
        new ApiError(
          'Unable to reach the server. Please check your connection and try again.',
          0,
        ),
      );
    }

    const { status, data } = error.response;
    const isLoginRequest = error.config?.url?.includes('/admin/login') ?? false;

    if (status === 401 && !isLoginRequest) {
      clearAuthToken();
      unauthorizedListeners.forEach((listener) => listener());
    }

    const firstValidationMessage = data?.errors
      ? Object.values(data.errors)[0]?.[0]
      : undefined;

    const message =
      firstValidationMessage ??
      data?.message ??
      (status >= 500
        ? 'The server encountered an error. Please try again later.'
        : `Request failed with status ${status}.`);

    return Promise.reject(new ApiError(message, status, data?.errors));
  },
);

// ---- Typed helpers (unwrap `data`) ----

export async function apiGet<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const res = await apiClient.get<ApiEnvelope<T>>(url, config);
  return res.data.data;
}

export async function apiPost<T, B = unknown>(
  url: string,
  body?: B,
  config?: AxiosRequestConfig,
): Promise<T> {
  const res = await apiClient.post<ApiEnvelope<T>>(url, body, config);
  return res.data.data;
}

export async function apiPut<T, B = unknown>(
  url: string,
  body?: B,
  config?: AxiosRequestConfig,
): Promise<T> {
  const res = await apiClient.put<ApiEnvelope<T>>(url, body, config);
  return res.data.data;
}

export async function apiPatch<T, B = unknown>(
  url: string,
  body?: B,
  config?: AxiosRequestConfig,
): Promise<T> {
  const res = await apiClient.patch<ApiEnvelope<T>>(url, body, config);
  return res.data.data;
}

export async function apiDelete<T = void>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const res = await apiClient.delete<ApiEnvelope<T>>(url, config);
  return res.data.data;
}

/** Extract a user-facing message from any thrown value. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
