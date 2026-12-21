'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

const navLinks = [
  { name: 'Home', href: '/' },
  { name: 'Catering Services', href: '/packages' },
  { name: 'About Us', href: '/about' },
  { name: 'Contact', href: '/contact' },
];

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const closeMenu = () => setIsMenuOpen(false);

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
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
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
            Get Started
          </Link>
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
            ? 'max-h-[450px] opacity-100'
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
          <div className="mt-3 flex gap-3 border-t border-[#F1E8DF] pt-4">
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
              Get Started
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
