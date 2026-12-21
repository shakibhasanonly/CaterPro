import Link from 'next/link';

export default function PartnerCTA() {
  return (
    <section className="section-padding bg-white">
      <div className="container-shell">
        <div className="relative overflow-hidden rounded-3xl bg-[#252525] px-6 py-16 text-center text-white md:px-12">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#F28C28]/10" />
          <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#F28C28]/10" />

          <div className="relative mx-auto max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[3px] text-[#F28C28]">
              Grow Your Catering Business
            </p>

            <h2 className="mt-4 text-3xl font-bold leading-tight md:text-4xl">
              Become a CaterPro Partner
            </h2>

            <p className="mt-5 leading-7 text-gray-300">
              Are you a catering professional? Join CaterPro, showcase your
              catering packages and connect with customers looking for quality
              catering services.
            </p>

            <Link
              href="/contact"
              className="mt-8 inline-flex items-center justify-center rounded-lg bg-[#F28C28] px-8 py-3.5 font-semibold text-white transition hover:bg-[#DB7414]"
            >
              Become a Catering Partner
              <span className="ml-2" aria-hidden="true">
                →
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
