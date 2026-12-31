import Link from 'next/link';

const values = [
  {
    number: '01',
    title: 'Quality First',
    description:
      'We focus on quality food, fresh ingredients, and reliable catering services for every occasion.',
  },
  {
    number: '02',
    title: 'Customer Satisfaction',
    description:
      'Our goal is to make event planning easier and deliver a smooth experience for every customer.',
  },
  {
    number: '03',
    title: 'Reliable Service',
    description:
      'We bring customers and catering managers together through a simple and organized platform.',
  },
];

export default function AboutPage() {
  return (
    <main className="bg-[#FAFCFE] text-[#252525]">
      {/* Hero */}
      <section className="bg-[#FFF4E8] px-5 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl text-center">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#C47B32]">
            Get to Know Us
          </p>

          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight text-[#173B57] sm:text-5xl lg:text-6xl">
            Making Every Event More Memorable
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-gray-600 sm:text-lg">
            CaterPro makes finding and managing catering services easier. From
            family celebrations to corporate events, we help bring great food
            and better event experiences together.
          </p>

          <Link
            href="/packages"
            className="mt-8 inline-flex rounded-lg bg-[#F28C28] px-7 py-3.5 font-semibold text-white transition hover:bg-[#d97516]"
          >
            Explore Our Packages
          </Link>
        </div>
      </section>

      {/* Introduction */}
      <section className="px-5 py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#C47B32]">
              About CaterPro
            </p>

            <h2 className="text-3xl font-bold leading-tight text-[#173B57] sm:text-4xl">
              Your Event, Our Catering Platform
            </h2>

            <p className="mt-6 leading-8 text-gray-600">
              Planning catering for an event can be complicated. Finding the
              right package, communicating with service providers, and managing
              bookings takes time.
            </p>

            <p className="mt-4 leading-8 text-gray-600">
              CaterPro brings these activities together in one platform.
              Customers can explore catering packages, check menu details, and
              manage their bookings. Catering managers can organize packages and
              handle event requests efficiently.
            </p>
          </div>

          <div className="rounded-2xl border border-orange-100 bg-[#FFF4E8] p-8 sm:p-10">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-[#F28C28] text-2xl text-white">
              ✦
            </div>

            <h3 className="text-2xl font-bold text-[#173B57]">
              One Platform, Better Coordination
            </h3>

            <p className="mt-4 leading-8 text-gray-600">
              Discover catering services, book suitable packages, and keep track
              of your event through a simple and organized experience.
            </p>

            <Link
              href="/packages"
              className="mt-6 inline-flex font-semibold text-[#C47B32] hover:text-[#173B57]"
            >
              Discover Packages →
            </Link>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="bg-[#173B57] px-5 py-20 text-white sm:py-24">
        <div className="mx-auto max-w-4xl text-center">
          <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-orange-300">
            Our Mission
          </p>

          <h2 className="text-3xl font-bold leading-tight sm:text-4xl">
            Making Catering Management Simple and Accessible
          </h2>

          <p className="mx-auto mt-6 max-w-3xl text-base leading-8 text-blue-100 sm:text-lg">
            Our mission is to connect customers with catering service providers
            through a reliable digital platform. We aim to simplify package
            discovery, booking management, and event coordination for everyone.
          </p>
        </div>
      </section>

      {/* Core Values */}
      <section className="px-5 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#C47B32]">
              What Matters to Us
            </p>

            <h2 className="text-3xl font-bold text-[#173B57] sm:text-4xl">
              Our Core Values
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {values.map(value => (
              <article
                key={value.number}
                className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <span className="text-sm font-bold text-[#F28C28]">
                  {value.number}
                </span>

                <h3 className="mt-4 text-xl font-bold text-[#173B57]">
                  {value.title}
                </h3>

                <p className="mt-4 leading-7 text-gray-600">
                  {value.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-20">
        <div className="mx-auto max-w-7xl rounded-2xl bg-[#FFF4E8] px-6 py-14 text-center sm:px-12">
          <h2 className="text-3xl font-bold text-[#173B57]">
            Planning Your Next Event?
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-gray-600">
            Explore our catering packages and find the right option for your
            special occasion.
          </p>

          <Link
            href="/packages"
            className="mt-7 inline-flex rounded-lg bg-[#F28C28] px-7 py-3.5 font-semibold text-white transition hover:bg-[#d97516]"
          >
            Browse Catering Packages
          </Link>
        </div>
      </section>
    </main>
  );
}
