import Image from 'next/image';
import Link from 'next/link';

const socialLinks = [
  { name: 'Facebook', href: '#' },
  { name: 'Instagram', href: '#' },
  { name: 'LinkedIn', href: '#' },
];

export default function Footer() {
  return (
    <footer className="bg-[#252525] text-white">
      <div className="container-shell grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <Link href="/" className="inline-block">
            <Image
              src="/caterpro-logo.png"
              alt="CaterPro Logo"
              width={180}
              height={55}
              className="h-auto w-40 brightness-0 invert"
            />
          </Link>

          <p className="mt-5 max-w-xs text-sm leading-7 text-gray-300">
            Discover quality catering services, explore delicious packages and
            make every occasion memorable with CaterPro.
          </p>

          <h3 className="mt-6 text-sm font-bold">Follow Us</h3>
          <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-300">
            {socialLinks.map(social => (
              <a
                key={social.name}
                href={social.href}
                className="transition hover:text-[#F28C28]"
              >
                {social.name}
              </a>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-lg font-bold">Quick Links</h3>

          <ul className="mt-5 space-y-3 text-sm text-gray-300">
            <li>
              <Link href="/" className="hover:text-[#F28C28]">
                Home
              </Link>
            </li>
            <li>
              <Link href="/packages" className="hover:text-[#F28C28]">
                Catering Services
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#F28C28]">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[#F28C28]">
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

        {/* Account */}
        <div>
          <h3 className="text-lg font-bold">My Account</h3>

          <ul className="mt-5 space-y-3 text-sm text-gray-300">
            <li>
              <Link href="/login" className="hover:text-[#F28C28]">
                Login
              </Link>
            </li>
            <li>
              <Link href="/register" className="hover:text-[#F28C28]">
                Register
              </Link>
            </li>
            <li>
              <Link href="/packages" className="hover:text-[#F28C28]">
                Explore Packages
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact Information */}
        <div>
          <h3 className="text-lg font-bold">Contact Us</h3>

          <p className="mt-5 text-sm leading-7 text-gray-300">
            Have questions about our catering services? Get in touch with our
            team.
          </p>

          <div className="mt-4 space-y-3 text-sm text-gray-300">
            <p>
              <span className="font-semibold text-white">Phone:</span> +880
              1XXX-XXXXXX
            </p>
            <p>
              <span className="font-semibold text-white">Address:</span>{' '}
              CaterPro, Moulvibazar, Bangladesh (Demo Address)
            </p>
          </div>

          <Link
            href="/contact"
            className="mt-4 inline-block font-semibold text-[#F28C28] hover:text-[#DB7414]"
          >
            Get in Touch →
          </Link>
        </div>
      </div>

      {/* Newsletter */}
      <div className="border-t border-white/10">
        <div className="container-shell flex flex-col gap-5 py-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="font-bold">Stay Updated with CaterPro</h3>
            <p className="mt-1 text-sm text-gray-400">
              Subscribe to get updates about our catering services and packages.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row md:w-auto">
            <input
              type="email"
              placeholder="Enter your email address"
              aria-label="Email address"
              className="w-full rounded-lg border border-white/20 bg-white/10 px-4 py-3 text-sm text-white outline-none placeholder:text-gray-400 focus:border-[#F28C28] sm:w-64"
            />

            <button
              type="button"
              className="rounded-lg bg-[#F28C28] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#DB7414]"
            >
              Subscribe
            </button>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-white/10">
        <div className="container-shell py-5 text-center text-sm text-gray-400">
          © 2026 CaterPro. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
