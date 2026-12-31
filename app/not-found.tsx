import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#FAFCFE] px-5 py-20">
      <div className="mx-auto max-w-xl text-center">
        <p className="text-8xl font-extrabold tracking-tight text-[#F28C28] sm:text-9xl">
          404
        </p>

        <p className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-[#C47B32]">
          Page Not Found
        </p>

        <h1 className="mt-3 text-3xl font-bold text-[#173B57] sm:text-4xl">
          Oops! We Can&apos;t Find That Page
        </h1>

        <p className="mt-5 leading-8 text-gray-600">
          The page you are looking for may have been moved, removed, or is
          temporarily unavailable. Let&apos;s get you back to CaterPro.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="rounded-lg bg-[#F28C28] px-7 py-3.5 font-semibold text-white transition hover:bg-[#d97516]"
          >
            Back to Home
          </Link>

          <Link
            href="/packages"
            className="rounded-lg border border-[#173B57] px-7 py-3.5 font-semibold text-[#173B57] transition hover:bg-[#173B57] hover:text-white"
          >
            Explore Packages
          </Link>
        </div>
      </div>
    </main>
  );
}
