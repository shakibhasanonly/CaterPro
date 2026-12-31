import Link from 'next/link';

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#FAFCFE] px-5 py-20">
      <div className="mx-auto max-w-xl text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#FFF4E8] text-4xl text-[#C47B32]">
          !
        </div>

        <p className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-[#C47B32]">
          Access Restricted
        </p>

        <h1 className="mt-3 text-3xl font-bold text-[#173B57] sm:text-4xl">
          You Don&apos;t Have Permission
        </h1>

        <p className="mt-5 leading-8 text-gray-600">
          Sorry, you are not authorized to access this page. Please sign in with
          an account that has the required permissions, or return to the
          homepage.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/login"
            className="rounded-lg bg-[#F28C28] px-7 py-3.5 font-semibold text-white transition hover:bg-[#d97516]"
          >
            Sign In
          </Link>

          <Link
            href="/"
            className="rounded-lg border border-[#173B57] px-7 py-3.5 font-semibold text-[#173B57] transition hover:bg-[#173B57] hover:text-white"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
