import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { Button } from '@/components/ui';

// ---- Location state shape ----

interface LoginLocationState {
  from?: string;
}

// ---- Eye icon (toggle password visibility) ----

function EyeIcon({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.964-7.178z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    );
  }
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
    </svg>
  );
}

// ---- Component ----

/**
 * AdminLoginPage — Phase 3.2 UI, Phase 4.5 real authentication.
 *
 * Credentials are verified by Laravel (POST /api/admin/login, Sanctum token).
 *
 * IMPORTANT:
 *   - Do not add credential logic here — the backend is authoritative.
 *   - No secrets or real passwords are stored in the frontend.
 */
export function AdminLoginPage() {
  const { isAuthenticated, isInitializing, login, loginError } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect destination after login
  const from =
    (location.state as LoginLocationState | null)?.from ?? '/admin';

  // If already authenticated (or session restored), redirect to dashboard
  if (isAuthenticated && !isInitializing) {
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const success = await login(email, password);
      if (success) {
        navigate(from, { replace: true });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-brand-950">
      {/* ---- Background decoration ---- */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        {/* Subtle radial gradient glow */}
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-brand-500/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-brand-600/10 blur-3xl" />
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              'linear-gradient(var(--color-brand-400) 1px, transparent 1px), linear-gradient(90deg, var(--color-brand-400) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
      </div>

      {/* ---- Main centered content ---- */}
      <div className="flex-1 flex items-center justify-center px-4 py-12 relative">
        <div className="w-full max-w-sm">

          {/* ---- Logo / Brand ---- */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-brand-500 flex items-center justify-center mb-4 shadow-lg shadow-brand-500/30">
              <span className="text-white text-2xl font-bold">N</span>
            </div>
            <h1 className="text-2xl font-bold text-white! tracking-tight">
              NYH Admin
            </h1>
            <p className="text-brand-400 text-sm mt-1">
              Accommodation Booking System
            </p>
          </div>

          {/* ---- Card ---- */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 shadow-modal">

            <div className="mb-6">
              <h2 className="text-lg font-semibold text-white!">
                Sign in to your account
              </h2>
              <p className="text-brand-400 text-sm mt-1">
                Enter your credentials to access the dashboard.
              </p>
            </div>

            {/* ---- Error message ---- */}
            {loginError && (
              <div
                role="alert"
                className="flex items-center gap-2 mb-5 p-3 rounded-xl bg-danger-50 border border-danger-500/30"
              >
                <svg
                  className="w-4 h-4 text-danger-500 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                  />
                </svg>
                <p className="text-sm text-danger-700">{loginError}</p>
              </div>
            )}

            {/* ---- Form ---- */}
            <form
              id="admin-login-form"
              onSubmit={handleSubmit}
              noValidate
              className="space-y-5"
            >
              {/* Email */}
              <div>
                <label
                  htmlFor="admin-login-email"
                  className="block text-sm font-medium text-brand-200 mb-1.5"
                >
                  Email address
                </label>
                <input
                  id="admin-login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSubmitting}
                  placeholder="admin@nyh.id"
                  className={[
                    'w-full px-4 py-3 rounded-xl text-sm',
                    'bg-brand-900/50 border border-brand-700',
                    'text-white', 'placeholder-brand-500',
                    'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent',
                    'transition-colors duration-200',
                    'disabled:opacity-60 disabled:cursor-not-allowed',
                  ].join(' ')}
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="admin-login-password"
                  className="block text-sm font-medium text-brand-200 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isSubmitting}
                    placeholder="Enter your password"
                    className={[
                      'w-full px-4 py-3 pr-12 rounded-xl text-sm',
                      'bg-brand-900/50 border border-brand-700',
                      'text-white', 'placeholder-brand-500',
                      'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent',
                      'transition-colors duration-200',
                      'disabled:opacity-60 disabled:cursor-not-allowed',
                    ].join(' ')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    disabled={isSubmitting}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-400 hover:text-brand-200 transition-colors disabled:opacity-50"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <EyeIcon open={showPassword} />
                  </button>
                </div>
              </div>

              {/* Submit */}
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={isSubmitting}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Signing in…' : 'Sign in'}
              </Button>
            </form>
          </div>

          {/* ---- Footer links ---- */}
          <div className="mt-6 flex items-center justify-center gap-4 text-sm text-brand-500">
            <Link
              to="/"
              className="hover:text-brand-300 transition-colors flex items-center gap-1.5"
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3"
                />
              </svg>
              Back to site
            </Link>
          </div>
        </div>
      </div>

      {/* ---- Footer ---- */}
      <footer className="relative text-center py-4">
        <p className="text-xs text-brand-700">
          NYH Booking System &mdash; Admin Dashboard
        </p>
      </footer>
    </div>
  );
}
