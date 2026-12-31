'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data, error } = await authClient.signIn.email({
        email,
        password,
      });

      if (error) {
        setError(error.message || 'Invalid email or password.');
        return;
      }

      const user = data?.user as
        | (typeof data.user & { role?: string })
        | undefined;

      const role = user?.role;

      if (role === 'admin') {
        router.push('/dashboard/admin');
      } else if (role === 'manager') {
        router.push('/dashboard/manager');
      } else {
        router.push('/dashboard/customer');
      }

      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setGoogleLoading(true);

    try {
      await authClient.signIn.social({
        provider: 'google',
        callbackURL: window.location.origin,
      });
    } catch {
      setError('Google login failed. Please try again.');
      setGoogleLoading(false);
    }
  };

  return (
    <main className="flex flex-1 items-center justify-center bg-[#FFF4E8] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#EAEAEA] bg-white p-7 shadow-sm sm:p-9">
        {/* Heading */}
        <div className="mb-7 text-center">
          <h1 className="text-2xl font-bold text-[#252525]">Welcome Back!</h1>

          <p className="mt-2 text-sm text-[#737373]">
            Log in to manage your catering experience.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-[#252525]"
            >
              Email Address
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className="w-full rounded-lg border border-[#EAEAEA] px-4 py-3 text-sm outline-none transition focus:border-[#F28C28]"
            />
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-[#252525]"
            >
              Password
            </label>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="w-full rounded-lg border border-[#EAEAEA] px-4 py-3 pr-12 text-sm outline-none transition focus:border-[#F28C28]"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#737373] transition hover:text-[#F28C28]"
              >
                {showPassword ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-5 w-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9.9 5.2A10.7 10.7 0 0112 5c5 0 8.3 4.5 9 7-.3 1.1-1.2 2.5-2.7 3.7M6.2 6.2C3.8 7.8 2.4 10 3 12c.7 2.5 4 7 9 7 1.2 0 2.3-.2 3.3-.7"
                    />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-5 w-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z"
                    />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Forgot Password */}
          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-sm font-medium text-[#F28C28] transition hover:text-[#DB7414]"
            >
              Forgot Password?
            </Link>
          </div>

          {/* Error */}
          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#F28C28] py-3 font-semibold text-white transition hover:bg-[#DB7414] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Logging In...' : 'Login'}
          </button>
        </form>

        {/* Divider */}
        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#EAEAEA]" />
          <span className="text-xs text-[#737373]">OR</span>
          <div className="h-px flex-1 bg-[#EAEAEA]" />
        </div>

        {/* Google Login */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={googleLoading}
          className="flex w-full items-center justify-center gap-3 rounded-lg border border-[#EAEAEA] py-3 text-sm font-medium text-[#252525] transition hover:bg-[#FFF4E8] disabled:opacity-60"
        >
          <svg viewBox="0 0 48 48" className="h-5 w-5">
            <path
              fill="#EA4335"
              d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.5 5.4 2.4 13.2l7.8 6.1C12.1 13.1 17.6 9.5 24 9.5z"
            />
            <path
              fill="#4285F4"
              d="M46.1 24.5c0-1.5-.1-3-.4-4.5H24v9h12.4c-.6 2.9-2.2 5.4-4.6 7.1l7.3 5.7c4.5-4.2 7-10.3 7-17.3z"
            />
            <path
              fill="#FBBC05"
              d="M10.2 28.7a14.5 14.5 0 010-9.4l-7.8-6.1a24 24 0 000 21.6z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.5 0 12-2.1 16-5.8l-7.3-5.7c-2 1.3-4.6 2.1-8.7 2.1-6.4 0-11.9-3.6-13.8-9.2l-7.8 6.1C6.5 43.4 14.6 48 24 48z"
            />
          </svg>

          {googleLoading ? 'Connecting...' : 'Continue with Google'}
        </button>

        {/* Register Link */}
        <p className="mt-7 text-center text-sm text-[#737373]">
          Don&apos;t have an account?{' '}
          <Link
            href="/register"
            className="font-semibold text-[#F28C28] transition hover:text-[#DB7414]"
          >
            Create Account
          </Link>
        </p>
      </div>
    </main>
  );
}
