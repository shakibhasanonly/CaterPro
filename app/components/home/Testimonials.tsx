export default function Testimonials() {
  return (
    <section className="section-padding bg-[#FFF4E8]">
      <div className="container-shell">
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-[3px] text-[#F28C28]">
            Customer Experiences
          </p>

          <h2 className="mt-3 text-3xl font-bold md:text-4xl">
            What Our Customers Say
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-[#737373]">
            We believe every successful event starts with a great catering
            experience.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-2xl rounded-2xl border border-[#EAEAEA] bg-white px-6 py-12 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF4E8] text-3xl">
            💬
          </div>

          <h3 className="mt-5 text-xl font-bold text-[#252525]">
            Your Experience Matters!
          </h3>

          <p className="mt-3 text-sm leading-7 text-[#737373]">
            Customer reviews will appear here as soon as our customers share
            their experiences after completing their events.
          </p>

          <p className="mt-5 text-sm font-semibold text-[#F28C28]">
            Real experiences. Honest feedback.
          </p>
        </div>
      </div>
    </section>
  );
}
