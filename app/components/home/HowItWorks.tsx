'use client';

import { motion, useReducedMotion } from 'motion/react';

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
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="section-padding overflow-hidden bg-[#FFF4E8]">
      <div className="container-shell">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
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
        </motion.div>

        <div className="mt-10 grid gap-9 sm:mt-14 sm:grid-cols-2 sm:gap-10 lg:grid-cols-4">
          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.45,
                delay: shouldReduceMotion ? 0 : index * 0.12,
              }}
              whileHover={shouldReduceMotion ? undefined : { y: -5 }}
              className="text-center"
            >
              <motion.div
                whileHover={shouldReduceMotion ? undefined : { scale: 1.1 }}
                transition={{ duration: 0.25 }}
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#252525] text-xl font-bold text-[#F28C28]"
              >
                {step.number}
              </motion.div>

              <h3 className="mt-5 text-lg font-bold sm:mt-6">{step.title}</h3>

              <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-[#737373]">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
