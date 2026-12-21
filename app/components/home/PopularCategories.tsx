import Link from 'next/link';

const categories = [
  {
    name: 'Wedding Catering',
    description: 'Make your special day memorable with delicious food.',
    icon: '💍',
    value: 'Wedding',
  },
  {
    name: 'Corporate Events',
    description: 'Professional catering for meetings and business events.',
    icon: '🏢',
    value: 'Corporate',
  },
  {
    name: 'Birthday Parties',
    description: 'Celebrate birthdays with food everyone will love.',
    icon: '🎂',
    value: 'Birthday',
  },
  {
    name: 'Outdoor Events',
    description: 'Enjoy great food at your outdoor celebrations.',
    icon: '🌳',
    value: 'Outdoor',
  },
  {
    name: 'Family Gatherings',
    description: 'Bring everyone together with delightful meals.',
    icon: '👨‍👩‍👧‍👦',
    value: 'Family',
  },
];

export default function PopularCategories() {
  return (
    <section className="section-padding bg-white">
      <div className="container-shell">
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-[3px] text-[#F28C28]">
            Find Your Perfect Catering
          </p>

          <h2 className="mt-3 text-3xl font-bold md:text-4xl">
            Popular Categories
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-[#737373]">
            Whatever the occasion, find catering services that perfectly match
            your event.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map(category => (
            <Link
              key={category.value}
              href={`/packages?category=${encodeURIComponent(category.value)}`}
              className="group rounded-2xl border border-[#EAEAEA] bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-[#F28C28] hover:shadow-lg"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#FFF4E8] text-3xl transition duration-300 group-hover:bg-[#F28C28]">
                {category.icon}
              </div>

              <h3 className="mt-5 text-xl font-bold transition-colors group-hover:text-[#F28C28]">
                {category.name}
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#737373]">
                {category.description}
              </p>

              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#F28C28]">
                Explore Packages
                <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
