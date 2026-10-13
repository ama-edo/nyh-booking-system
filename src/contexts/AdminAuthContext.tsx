import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { AdminUser, AdminRole } from '@/types';
import { apiGet, apiPost, getErrorMessage, onUnauthorized } from '@/lib/apiClient';
import { clearAuthToken, getAuthToken, setAuthToken } from '@/lib/tokenStorage';

// ---- Context Shape ----

interface AdminAuthContextValue {
  /** The currently authenticated admin user, or null if not logged in. */
  currentAdmin: AdminUser | null;
  /** Convenience flag — true when currentAdmin is not null. */
  isAuthenticated: boolean;
  /**
   * True while a stored token is being validated against GET /api/admin/me
   * on first load. Route guards must wait for this before redirecting.
   */
  isInitializing: boolean;
  /** Convenience accessor for the current role. */
  role: AdminRole | null;
  /**
   * Login — Phase 4.5: POST /api/admin/login (Laravel Sanctum).
   * On success the token is stored in localStorage and currentAdmin is set.
   * On failure loginError is populated and the promise resolves to false.
   */
  login: (email: string, password: string) => Promise<boolean>;
  /** Logout — POST /api/admin/logout, then clears the local session. */
  logout: () => Promise<void>;
  /** Non-null when the last login attempt failed. */
  loginError: string | null;
}

// ---- API shapes ----

interface ApiAdminUser {
  id: number | string;
  name: string;
  email: string;
  role: AdminRole;
  avatarUrl?: string | null;
}

interface LoginResponse {
  token: string;
  user: ApiAdminUser;
}

function toAdminUser(user: ApiAdminUser): AdminUser {
  return {
    id: String(user.id),
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatarUrl ?? undefined,
  };
}

// ---- Context ----

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

// ---- Provider ----

interface AdminAuthProviderProps {
  children: ReactNode;
}

export function AdminAuthProvider({ children }: AdminAuthProviderProps) {
  const queryClient = useQueryClient();
  const [currentAdmin, setCurrentAdmin] = useState<AdminUser | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(() => getAuthToken() !== null);

  const isAuthenticated = currentAdmin !== null;
  const role = currentAdmin?.role ?? null;

  /** Restore session on mount when a token exists. */
  useEffect(() => {
    if (!getAuthToken()) return;
    let cancelled = false;

    apiGet<ApiAdminUser>('/admin/me')
      .then((user) => {
        if (!cancelled) setCurrentAdmin(toAdminUser(user));
      })
      .catch(() => {
        clearAuthToken();
        if (!cancelled) setCurrentAdmin(null);
      })
      .finally(() => {
        if (!cancelled) setIsInitializing(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  /** Any 401 from the API (expired / revoked token) resets the session. */
  useEffect(() => {
    return onUnauthorized(() => {
      setCurrentAdmin(null);
      queryClient.clear();
    });
  }, [queryClient]);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    setLoginError(null);

    // UI-level validation only — the backend enforces the real rules.
    if (!email.trim() || !password.trim()) {
      setLoginError('Please enter your email and password.');
      return false;
    }

    try {
      const result = await apiPost<LoginResponse>('/admin/login', {
        email: email.trim(),
        password,
      });
      setAuthToken(result.token);
      setCurrentAdmin(toAdminUser(result.user));
      return true;
    } catch (error) {
      setLoginError(getErrorMessage(error, 'Unable to sign in. Please try again.'));
      return false;
    }
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      if (getAuthToken()) {
        await apiPost('/admin/logout');
      }
    } catch {
      // Token may already be invalid — clear locally regardless.
    } finally {
      clearAuthToken();
      setCurrentAdmin(null);
      setLoginError(null);
      queryClient.clear();
    }
  }, [queryClient]);

  return (
    <AdminAuthContext.Provider
      value={{ currentAdmin, isAuthenticated, isInitializing, role, login, logout, loginError }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

// ---- Hook ----

/**
 * Consume the AdminAuthContext.
 * Must be used inside <AdminAuthProvider>.
 *
 * eslint-disable-next-line is intentional: this hook and the provider
 * are co-located in the same file as a cohesive auth module.
 * Fast-refresh is not a concern for context/hook files.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error(
      'useAdminAuth must be used within <AdminAuthProvider>. ' +
        'Wrap admin routes in <AdminAuthProvider>.',
    );
  }
  return ctx;
}
