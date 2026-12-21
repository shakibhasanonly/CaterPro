import Image from 'next/image';
import Link from 'next/link';

export default function HeroSection() {
  return (
    <section className="bg-[#252525] text-white">
      <div className="container-shell grid items-center gap-12 py-20 md:grid-cols-2 md:py-28">
        <div>
          <p className="mb-5 text-sm font-bold uppercase tracking-[3px] text-[#F28C28]">
            Exceptional Food. Extraordinary Moments.
          </p>

          <h1 className="max-w-xl text-4xl font-extrabold leading-tight md:text-6xl">
            Make Every Occasion
            <span className="text-[#F28C28]"> Delicious.</span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-8 text-gray-300 md:text-lg">
            Discover the perfect catering packages for your weddings, corporate
            events, birthdays and family celebrations with CaterPro.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link href="/packages" className="primary-button">
              Explore Catering Services →
            </Link>

            <Link
              href="/contact"
              className="rounded-full border border-white px-7 py-3 font-semibold text-white transition hover:bg-white hover:text-[#252525]"
            >
              Become a Catering Partner
            </Link>
          </div>
        </div>

        <div className="relative h-[330px] overflow-hidden rounded-3xl md:h-[480px]">
          <Image
            src="https://images.unsplash.com/photo-1555244162-803834f70033"
            alt="Professional catering food arrangement"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
