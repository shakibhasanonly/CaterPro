import Link from 'next/link';

export default function ContactPage() {
  return (
    <main className="bg-[#FAFCFE] text-[#252525]">
      {/* Hero */}
      <section className="bg-[#FFF4E8] px-5 py-20 sm:py-24">
        <div className="mx-auto max-w-4xl text-center">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#C47B32]">
            Contact Us
          </p>

          <h1 className="text-4xl font-extrabold leading-tight text-[#173B57] sm:text-5xl">
            We Would Love to Hear From You
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-gray-600 sm:text-lg">
            Have questions about our catering packages or need help with your
            event booking? Get in touch with our team.
          </p>
        </div>
      </section>

      {/* Contact Information */}
      <section className="px-5 py-20 sm:py-24">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#C47B32]">
              Get in Touch
            </p>

            <h2 className="text-3xl font-bold text-[#173B57] sm:text-4xl">
              Let&apos;s Talk About Your Event
            </h2>

            <p className="mt-6 leading-8 text-gray-600">
              Whether you are looking for a catering package, need assistance
              with a booking, or have questions about CaterPro, we are here to
              help.
            </p>

            <div className="mt-8 space-y-5">
              <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                <h3 className="font-bold text-[#173B57]">Catering Services</h3>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  Explore our available packages for weddings, corporate events,
                  birthdays, and more.
                </p>
                <Link
                  href="/packages"
                  className="mt-3 inline-flex font-semibold text-[#C47B32] hover:text-[#173B57]"
                >
                  Browse Packages →
                </Link>
              </div>

              <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                <h3 className="font-bold text-[#173B57]">Booking Assistance</h3>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  Already have an account? Sign in to manage your bookings and
                  view your event information.
                </p>
                <Link
                  href="/login"
                  className="mt-3 inline-flex font-semibold text-[#C47B32] hover:text-[#173B57]"
                >
                  Sign In →
                </Link>
              </div>
            </div>
          </div>

          {/* Contact Message */}
          <div className="rounded-2xl border border-orange-100 bg-white p-7 shadow-sm sm:p-10">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-[#FFF4E8] text-2xl text-[#C47B32]">
              ✉
            </div>

            <h2 className="text-2xl font-bold text-[#173B57]">
              How Can We Help?
            </h2>

            <p className="mt-4 leading-8 text-gray-600">
              We appreciate your interest in CaterPro. For package information
              and booking-related assistance, explore the relevant sections of
              our platform.
            </p>

            <div className="mt-8 space-y-4">
              <Link
                href="/packages"
                className="flex w-full items-center justify-center rounded-lg bg-[#F28C28] px-6 py-3.5 font-semibold text-white transition hover:bg-[#d97516]"
              >
                Explore Catering Packages
              </Link>

              <Link
                href="/register"
                className="flex w-full items-center justify-center rounded-lg border border-[#173B57] px-6 py-3.5 font-semibold text-[#173B57] transition hover:bg-[#173B57] hover:text-white"
              >
                Create an Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-20">
        <div className="mx-auto max-w-6xl rounded-2xl bg-[#173B57] px-6 py-14 text-center text-white sm:px-12">
          <h2 className="text-3xl font-bold">Ready to Plan Your Next Event?</h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-blue-100">
            Find a catering package that fits your occasion and make your event
            memorable with CaterPro.
          </p>

          <Link
            href="/packages"
            className="mt-7 inline-flex rounded-lg bg-[#F28C28] px-7 py-3.5 font-semibold text-white transition hover:bg-[#d97516]"
          >
            Get Started
          </Link>
        </div>
      </section>
    </main>
  );
}
