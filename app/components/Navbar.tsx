'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

const navLinks = [
  { name: 'Home', href: '/' },
  { name: 'Catering Services', href: '/packages' },
  { name: 'About Us', href: '/about' },
  { name: 'Contact', href: '/contact' },
];

export default function Navbar() {
  const router = useRouter();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as
    | {
        name?: string;
        email?: string;
        image?: string | null;
        role?: string;
      }
    | undefined;

  const closeMenu = () => {
    setIsMenuOpen(false);
    setIsProfileOpen(false);
  };

  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      await authClient.signOut();
      closeMenu();
      router.push('/login');
      router.refresh();
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setLoggingOut(false);
    }
  };

  const getInitials = () => {
    if (!user?.name) return 'U';

    return user.name
      .split(' ')
      .map(part => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#F1E8DF] bg-white shadow-[0_3px_15px_rgba(37,37,37,0.05)]">
      <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-3 px-4 sm:h-[80px] sm:px-6 lg:h-[84px] lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMenu}
          className="flex shrink-0 items-center"
        >
          <Image
            src="/caterpro-logo.png"
            alt="CaterPro Logo"
            width={1293}
            height={392}
            priority
            className="h-[54px] w-auto object-contain sm:h-[60px] lg:h-[64px]"
          />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-6 lg:flex xl:gap-8">
          {navLinks.map(link => (
            <Link
              key={link.name}
              href={link.href}
              className="relative py-2 text-[15px] font-semibold text-[#252525] transition-colors duration-200 hover:text-[#F28C28] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-[#F28C28] after:transition-all after:duration-300 hover:after:w-full"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Authentication */}
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          {isPending ? (
            <div className="h-10 w-24 animate-pulse rounded-lg bg-[#FFF4E8]" />
          ) : user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2 rounded-full border border-[#F1E8DF] py-1.5 pl-1.5 pr-3 transition hover:bg-[#FFF4E8]"
                aria-expanded={isProfileOpen}
                aria-label="Open profile menu"
              >
                {user.image ? (
                  <Image
                    src={user.image}
                    alt="Profile"
                    width={38}
                    height={38}
                    unoptimized
                    className="h-[38px] w-[38px] rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-[#F28C28] text-sm font-bold text-white">
                    {getInitials()}
                  </span>
                )}

                <span className="max-w-[120px] truncate text-sm font-semibold text-[#252525]">
                  {user.name || 'My Account'}
                </span>

                <svg
                  className={`h-4 w-4 text-[#737373] transition-transform ${
                    isProfileOpen ? 'rotate-180' : ''
                  }`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m6 9 6 6 6-6"
                  />
                </svg>
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 top-full mt-3 w-64 overflow-hidden rounded-xl border border-[#EAEAEA] bg-white py-2 shadow-lg">
                  <div className="border-b border-[#EAEAEA] px-4 py-3">
                    <p className="truncate text-sm font-semibold text-[#252525]">
                      {user.name || 'User'}
                    </p>
                    <p className="truncate text-xs text-[#737373]">
                      {user.email}
                    </p>
                  </div>

                  <Link
                    href="/dashboard"
                    onClick={closeMenu}
                    className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-[#252525] transition hover:bg-[#FFF4E8] hover:text-[#F28C28]"
                  >
                    <svg
                      className="h-5 w-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <rect x="3" y="3" width="8" height="8" rx="1" />
                      <rect x="13" y="3" width="8" height="5" rx="1" />
                      <rect x="13" y="10" width="8" height="11" rx="1" />
                      <rect x="3" y="13" width="8" height="8" rx="1" />
                    </svg>
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <svg
                      className="h-5 w-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M10 17l5-5-5-5m5 5H3m9-9h6a2 2 0 012 2v14a2 2 0 01-2 2h-6"
                      />
                    </svg>
                    {loggingOut ? 'Logging Out...' : 'Logout'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-4 py-2.5 text-[15px] font-semibold text-[#252525] transition hover:bg-[#FFF4E8] hover:text-[#DB7414]"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="rounded-lg bg-[#F28C28] px-5 py-2.5 text-[15px] font-bold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#DB7414] hover:shadow-md"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#F1E8DF] text-xl text-[#252525] transition hover:border-[#F28C28] hover:bg-[#FFF4E8] lg:hidden"
          aria-label={
            isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? (
            <span className="text-[#F28C28]">✕</span>
          ) : (
            <span>☰</span>
          )}
        </button>
      </nav>

      {/* Mobile Navigation */}
      <div
        className={`overflow-hidden border-t border-[#F1E8DF] bg-white transition-all duration-300 lg:hidden ${
          isMenuOpen
            ? 'max-h-[650px] opacity-100'
            : 'pointer-events-none max-h-0 opacity-0'
        }`}
      >
        <div className="mx-auto max-w-7xl px-5 py-4 sm:px-6">
          <div className="flex flex-col gap-1">
            {navLinks.map(link => (
              <Link
                key={link.name}
                href={link.href}
                onClick={closeMenu}
                className="rounded-lg px-4 py-3 text-base font-semibold text-[#252525] transition hover:bg-[#FFF4E8] hover:text-[#F28C28]"
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Mobile Authentication */}
          <div className="mt-3 border-t border-[#F1E8DF] pt-4">
            {isPending ? (
              <div className="h-12 animate-pulse rounded-lg bg-[#FFF4E8]" />
            ) : user ? (
              <div className="space-y-2">
                <div className="flex items-center gap-3 px-3 py-3">
                  {user.image ? (
                    <Image
                      src={user.image}
                      alt="Profile"
                      width={42}
                      height={42}
                      unoptimized
                      className="h-[42px] w-[42px] rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#F28C28] text-sm font-bold text-white">
                      {getInitials()}
                    </span>
                  )}

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#252525]">
                      {user.name || 'User'}
                    </p>
                    <p className="truncate text-xs text-[#737373]">
                      {user.email}
                    </p>
                  </div>
                </div>

                <Link
                  href="/dashboard"
                  onClick={closeMenu}
                  className="block rounded-lg px-4 py-3 text-center text-sm font-semibold text-[#252525] transition hover:bg-[#FFF4E8]"
                >
                  Dashboard
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="w-full rounded-lg bg-red-50 px-4 py-3 text-center text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                >
                  {loggingOut ? 'Logging Out...' : 'Logout'}
                </button>
              </div>
            ) : (
              <div className="flex gap-3">
                <Link
                  href="/login"
                  onClick={closeMenu}
                  className="flex-1 rounded-lg border border-[#F28C28] px-4 py-3 text-center text-[15px] font-bold text-[#252525] transition hover:bg-[#FFF4E8]"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  onClick={closeMenu}
                  className="flex-1 rounded-lg bg-[#F28C28] px-4 py-3 text-center text-[15px] font-bold text-white transition hover:bg-[#DB7414]"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
