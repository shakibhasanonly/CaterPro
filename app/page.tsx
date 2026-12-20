import Image from 'next/image';
import Link from 'next/link';

const packages = [
  {
    name: 'Wedding Catering',
    category: 'WEDDING',
    price: '৳ 850',
    image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622',
    description:
      'Make your special day unforgettable with our premium wedding menu.',
  },
  {
    name: 'Corporate Events',
    category: 'CORPORATE',
    price: '৳ 650',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4',
    description:
      'Professional catering solutions for meetings and corporate events.',
  },
  {
    name: 'Birthday Celebration',
    category: 'BIRTHDAY',
    price: '৳ 550',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d',
    description: 'Delicious food and memorable moments for your celebrations.',
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#FAF9F5] text-[#183B32]">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#183B32] text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
          <div>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[4px] text-[#D9B76E]">
              Exceptional Food · Extraordinary Moments
            </p>

            <h1 className="max-w-xl text-5xl font-bold leading-tight md:text-6xl">
              Every Occasion Deserves
              <span className="text-[#D9B76E]"> Great Food.</span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-8 text-gray-200">
              From intimate family gatherings to grand celebrations, CaterPro
              brings delicious food and unforgettable experiences to your
              special moments.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/packages"
                className="rounded-full bg-[#D9B76E] px-8 py-4 font-semibold text-[#183B32] transition hover:bg-white"
              >
                Explore Packages →
              </Link>

              <Link
                href="/about"
                className="rounded-full border border-white px-8 py-4 font-semibold transition hover:bg-white hover:text-[#183B32]"
              >
                Discover More
              </Link>
            </div>

            <div className="mt-12 flex gap-10">
              <div>
                <h3 className="text-3xl font-bold text-[#D9B76E]">500+</h3>
                <p className="mt-1 text-sm text-gray-300">Events Served</p>
              </div>
              <div>
                <h3 className="text-3xl font-bold text-[#D9B76E]">50+</h3>
                <p className="mt-1 text-sm text-gray-300">Menu Options</p>
              </div>
              <div>
                <h3 className="text-3xl font-bold text-[#D9B76E]">100%</h3>
                <p className="mt-1 text-sm text-gray-300">Commitment</p>
              </div>
            </div>
          </div>

          <div className="relative h-[380px] overflow-hidden rounded-3xl md:h-[520px]">
            <Image
              src="https://images.unsplash.com/photo-1555244162-803834f70033"
              alt="Beautiful catering food arrangement"
              fill
              priority
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>

      {/* Packages Section */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="mb-12 text-center">
          <p className="font-semibold uppercase tracking-[3px] text-[#B58B3B]">
            Our Catering Services
          </p>
          <h2 className="mt-3 text-4xl font-bold">
            Packages For Every Occasion
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-gray-600">
            Discover our carefully crafted catering packages for your special
            events.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {packages.map(item => (
            <article
              key={item.name}
              className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-2 hover:shadow-xl"
            >
              <div className="relative h-60">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              </div>

              <div className="p-6">
                <p className="text-xs font-bold tracking-widest text-[#B58B3B]">
                  {item.category}
                </p>
                <h3 className="mt-2 text-xl font-bold">{item.name}</h3>
                <p className="mt-3 min-h-12 text-sm leading-6 text-gray-600">
                  {item.description}
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-5">
                  <div>
                    <p className="text-xs text-gray-500">Starting from</p>
                    <p className="text-xl font-bold">{item.price}</p>
                    <p className="text-xs text-gray-500">Per person</p>
                  </div>
                  <Link
                    href="/packages"
                    className="rounded-full bg-[#183B32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#B58B3B]"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/packages"
            className="inline-block rounded-full border-2 border-[#183B32] px-8 py-3 font-semibold transition hover:bg-[#183B32] hover:text-white"
          >
            View All Packages →
          </Link>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-[#F0EEE5] px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="font-semibold uppercase tracking-[3px] text-[#B58B3B]">
              Simple Process
            </p>
            <h2 className="mt-3 text-4xl font-bold">How CaterPro Works</h2>
          </div>

          <div className="mt-14 grid gap-10 text-center md:grid-cols-3">
            {[
              {
                number: '01',
                title: 'Choose Your Package',
                text: 'Explore our catering packages and find the perfect menu for your event.',
              },
              {
                number: '02',
                title: 'Book Your Event',
                text: 'Submit your event details and guest count through our simple booking process.',
              },
              {
                number: '03',
                title: 'Enjoy Your Event',
                text: 'Our team handles the catering while you enjoy your special occasion.',
              },
            ].map(step => (
              <div key={step.number}>
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#183B32] text-xl font-bold text-[#D9B76E]">
                  {step.number}
                </div>
                <h3 className="mt-6 text-xl font-bold">{step.title}</h3>
                <p className="mx-auto mt-3 max-w-xs leading-7 text-gray-600">
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#183B32] px-6 py-20 text-center text-white">
        <p className="font-semibold uppercase tracking-[3px] text-[#D9B76E]">
          Let&apos;s Make It Special
        </p>
        <h2 className="mx-auto mt-4 max-w-2xl text-4xl font-bold">
          Planning An Event? Let&apos;s Make It Delicious.
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-gray-300">
          Explore our catering packages and find the perfect solution for your
          next celebration.
        </p>
        <Link
          href="/packages"
          className="mt-8 inline-block rounded-full bg-[#D9B76E] px-9 py-4 font-bold text-[#183B32] transition hover:bg-white"
        >
          Explore Packages →
        </Link>
      </section>
    </main>
  );
}
