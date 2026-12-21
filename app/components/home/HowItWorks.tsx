const steps = [
  {
    number: '01',
    title: 'Explore Packages',
    description:
      'Browse catering packages and discover menus that match your event.',
  },
  {
    number: '02',
    title: 'Submit Your Booking',
    description:
      'Choose your event date, location, guest count and submit your request.',
  },
  {
    number: '03',
    title: 'Confirm Your Event',
    description:
      'The catering manager reviews your request and confirms the booking.',
  },
  {
    number: '04',
    title: 'Enjoy Your Event',
    description:
      'Track your booking and enjoy your special occasion with CaterPro.',
  },
];

export default function HowItWorks() {
  return (
    <section className="section-padding bg-[#FFF4E8]">
      <div className="container-shell">
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-[3px] text-[#F28C28]">
            Simple Booking Process
          </p>

          <h2 className="mt-3 text-3xl font-bold md:text-4xl">
            How CaterPro Works
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-[#737373]">
            Booking catering services is simple. Follow these four steps to plan
            your next event.
          </p>
        </div>

        <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(step => (
            <div key={step.number} className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#252525] text-xl font-bold text-[#F28C28] transition duration-300 hover:scale-110">
                {step.number}
              </div>

              <h3 className="mt-6 text-lg font-bold">{step.title}</h3>

              <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-[#737373]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
