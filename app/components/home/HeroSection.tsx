'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';

export default function HeroSection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="overflow-hidden bg-[#252525] text-white">
      <div className="container-shell grid items-center gap-10 py-14 sm:gap-12 sm:py-20 md:grid-cols-2 md:py-24 lg:py-28">
        {/* Hero Content */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, x: -35 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        >
          <p className="mb-4 text-xs font-bold uppercase tracking-[2px] text-[#F28C28] sm:mb-5 sm:text-sm sm:tracking-[3px]">
            Exceptional Food. Extraordinary Moments.
          </p>

          <h1 className="max-w-xl text-3xl font-extrabold leading-tight sm:text-4xl md:text-5xl lg:text-6xl">
            Make Every Occasion
            <span className="text-[#F28C28]"> Delicious.</span>
          </h1>

          <p className="mt-5 max-w-lg text-sm leading-7 text-gray-300 sm:mt-6 sm:text-base sm:leading-8 md:text-lg">
            Discover the perfect catering packages for your weddings, corporate
            events, birthdays and family celebrations with CaterPro.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:gap-4">
            <Link
              href="/packages"
              className="primary-button inline-flex items-center justify-center text-center"
            >
              Explore Catering Services →
            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-full border border-white px-7 py-3 text-center text-sm font-semibold text-white transition hover:bg-white hover:text-[#252525] sm:text-base"
            >
              Become a Catering Partner
            </Link>
          </div>
        </motion.div>

        {/* Hero Image */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: 'easeOut' }}
          className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl sm:rounded-3xl md:aspect-auto md:h-[400px] lg:h-[480px]"
        >
          <Image
            src="https://images.unsplash.com/photo-1555244162-803834f70033"
            alt="Professional catering food arrangement"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </motion.div>
      </div>
    </section>
  );
}
