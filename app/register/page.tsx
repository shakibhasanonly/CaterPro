'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Register with Email and Password
  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Name must contain at least 2 characters.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const { error: registerError } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (registerError) {
        setError(registerError.message || 'Registration failed.');
        return;
      }

      router.push('/');
      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Register with Google
  const handleGoogleSignUp = async () => {
    setError('');
    setGoogleLoading(true);

    try {
      await authClient.signIn.social({
        provider: 'google',
        callbackURL: 'http://localhost:3000/',
      });
    } catch {
      setError('Google sign up failed. Please try again.');
      setGoogleLoading(false);
    }
  };

  return (
    <main className="flex flex-1 items-center justify-center bg-[#FFF4E8] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#EAEAEA] bg-white p-7 shadow-sm sm:p-9">
        {/* Logo and Description */}
        <div className="mb-7 text-center">
          <Link href="/" className="mb-5 inline-flex justify-center">
            <Image
              src="/caterpro-logo.png"
              alt="CaterPro Logo"
              width={1293}
              height={392}
              preload
              className="h-auto w-[165px] object-contain"
            />
          </Link>

          <p className="text-sm text-[#737373]">
            Create your account and make every occasion special.
          </p>
        </div>

        {/* Registration Form */}
        <form onSubmit={handleRegister} className="space-y-4">
          {/* Full Name */}
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium text-[#252525]"
            >
              Full Name
            </label>

            <input
              id="name"
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Enter your full name"
              required
              minLength={2}
              autoComplete="name"
              className="w-full rounded-lg border border-[#EAEAEA] px-4 py-3 text-sm outline-none transition focus:border-[#F28C28]"
            />
          </div>

          {/* Email Address */}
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
              autoComplete="email"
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
                placeholder="Minimum 8 characters"
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full rounded-lg border border-[#EAEAEA] px-4 py-3 pr-12 text-sm outline-none transition focus:border-[#F28C28]"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-[#737373] transition hover:text-[#F28C28]"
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
                      d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.8 10.8 0 0112 5c5.5 0 9 7 9 7a15.7 15.7 0 01-3.2 3.8M6.2 6.2C4.1 7.6 3 12 3 12s3.5 7 9 7a9.8 9.8 0 004.1-.9"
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

          {/* Confirm Password */}
          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-2 block text-sm font-medium text-[#252525]"
            >
              Confirm Password
            </label>

            <div className="relative">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full rounded-lg border border-[#EAEAEA] px-4 py-3 pr-12 text-sm outline-none transition focus:border-[#F28C28]"
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={
                  showConfirmPassword
                    ? 'Hide confirm password'
                    : 'Show confirm password'
                }
                aria-pressed={showConfirmPassword}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-[#737373] transition hover:text-[#F28C28]"
              >
                {showConfirmPassword ? (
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
                      d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.8 10.8 0 0112 5c5.5 0 9 7 9 7a15.7 15.7 0 01-3.2 3.8M6.2 6.2C4.1 7.6 3 12 3 12s3.5 7 9 7a9.8 9.8 0 004.1-.9"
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

          {/* Error Message */}
          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
            >
              {error}
            </p>
          )}

          {/* Create Account Button */}
          <button
            type="submit"
            disabled={loading || googleLoading}
            className="w-full rounded-lg bg-[#F28C28] px-4 py-3 font-semibold text-white transition hover:bg-[#DB7414] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        {/* Divider */}
        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#EAEAEA]" />
          <span className="text-xs text-[#737373]">OR</span>
          <div className="h-px flex-1 bg-[#EAEAEA]" />
        </div>

        {/* Google Sign Up Button */}
        <button
          type="button"
          onClick={handleGoogleSignUp}
          disabled={loading || googleLoading}
          className="flex w-full items-center justify-center gap-3 rounded-lg border border-[#EAEAEA] px-4 py-3 text-sm font-semibold text-[#252525] transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <svg
            viewBox="0 0 48 48"
            className="h-5 w-5 shrink-0"
            aria-hidden="true"
          >
            <path
              fill="#4285F4"
              d="M43.6 24.5c0-1.5-.1-3-.4-4.5H24v8.5h11c-.5 2.7-2 5-4.3 6.5l7 5.4c4-3.7 5.9-9.1 5.9-15.9Z"
            />
            <path
              fill="#34A853"
              d="M24 44c5.6 0 10.3-1.9 13.7-5.1l-7-5.4c-1.9 1.3-4.1 2-6.7 2-5.2 0-9.6-3.5-11.2-8.2l-7.2 5.5C9 39.7 16 44 24 44Z"
            />
            <path
              fill="#FBBC05"
              d="M12.8 27.3a12 12 0 0 1 0-7.6l-7.2-5.5a20 20 0 0 0 0 18.6l7.2-5.5Z"
            />
            <path
              fill="#EA4335"
              d="M24 12c3 0 5.7 1 7.8 3.1l5.9-5.9C34.1 6 29.4 4 24 4 16 4 9 8.3 5.6 14.2l7.2 5.5C14.4 15.5 18.8 12 24 12Z"
            />
          </svg>

          {googleLoading ? 'Connecting to Google...' : 'Continue with Google'}
        </button>

        {/* Login Link */}
        <p className="mt-6 text-center text-sm text-[#737373]">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-semibold text-[#F28C28] hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </main>
  );
}
