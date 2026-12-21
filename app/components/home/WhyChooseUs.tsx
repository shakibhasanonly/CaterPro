const benefits = [
  {
    icon: '⭐',
    title: 'Quality Food & Service',
    description:
      'Discover carefully prepared menus and professional catering services for your special occasions.',
  },
  {
    icon: '💰',
    title: 'Transparent Pricing',
    description:
      'Explore fixed-price packages with clear per-person pricing before making your booking.',
  },
  {
    icon: '🤝',
    title: 'Trusted Catering Partners',
    description:
      'Connect with catering managers who handle your event with care and professionalism.',
  },
  {
    icon: '📅',
    title: 'Easy Booking Management',
    description:
      'Submit booking requests and track your event progress from one convenient platform.',
  },
];

export default function WhyChooseUs() {
  return (
    <section className="section-padding bg-[#252525] text-white">
      <div className="container-shell">
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-[3px] text-[#F28C28]">
            The CaterPro Advantage
          </p>

          <h2 className="mt-3 text-3xl font-bold md:text-4xl">
            Why Choose CaterPro?
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-gray-300">
            We make catering arrangements easier so you can focus on enjoying
            your special moments.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(benefit => (
            <div
              key={benefit.title}
              className="rounded-2xl border border-white/10 bg-white/5 p-7 transition duration-300 hover:-translate-y-1 hover:border-[#F28C28]/60 hover:bg-white/10"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#F28C28]/15 text-3xl">
                {benefit.icon}
              </div>

              <h3 className="mt-6 text-lg font-bold">{benefit.title}</h3>

              <p className="mt-3 text-sm leading-7 text-gray-300">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
