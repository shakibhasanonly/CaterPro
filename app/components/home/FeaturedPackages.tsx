'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';

type CateringPackage = {
  _id: string;
  name: string;
  category: string;
  description: string;
  image: string;
  pricePerPerson: number;
  minGuests: number;
};

type PackageResponse = {
  success: boolean;
  message?: string;
  data?: CateringPackage[];
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function FeaturedPackages() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const fetchFeaturedPackages = async () => {
      try {
        const response = await fetch(`${API_URL}/api/packages?page=1&limit=3`, {
          cache: 'no-store',
        });

        const result: PackageResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || 'Failed to fetch featured packages',
          );
        }

        setPackages(Array.isArray(result.data) ? result.data : []);
      } catch (error) {
        console.error('Featured packages API error:', error);
        setPackages([]);
      } finally {
        setLoading(false);
      }
    };

    void fetchFeaturedPackages();
  }, []);

  return (
    <section className="section-padding overflow-hidden">
      <div className="container-shell">
        {/* Section Heading */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mb-9 text-center sm:mb-12"
        >
          <p className="text-xs font-bold uppercase tracking-[2px] text-[#F28C28] sm:text-sm sm:tracking-[3px]">
            Our Catering Services
          </p>

          <h2 className="mt-3 text-2xl font-bold sm:text-3xl md:text-4xl">
            Featured Catering Packages
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#737373] sm:text-base">
            Explore our catering packages and find the right option for your
            next special event.
          </p>
        </motion.div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-7 lg:grid-cols-3 lg:gap-8">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-2xl bg-white"
              >
                <div className="h-52 bg-gray-200 sm:h-60" />

                <div className="space-y-3 p-5 sm:p-6">
                  <div className="h-4 w-1/3 rounded bg-gray-200" />
                  <div className="h-6 w-2/3 rounded bg-gray-200" />
                  <div className="h-12 rounded bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        ) : packages.length > 0 ? (
          /* Featured Package Cards */
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-7 lg:grid-cols-3 lg:gap-8">
            {packages.map((item, index) => (
              <motion.article
                key={item._id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.5,
                  delay: shouldReduceMotion ? 0 : index * 0.12,
                }}
                whileHover={shouldReduceMotion ? undefined : { y: -6 }}
                className="surface-card overflow-hidden transition-shadow duration-300 hover:shadow-xl"
              >
                {/* Package Image */}
                <div className="relative h-52 bg-[#FFF4E8] sm:h-60">
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 hover:scale-105"
                    />
                  )}
                </div>

                {/* Package Information */}
                <div className="p-5 sm:p-6">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#F28C28]">
                    {item.category}
                  </p>

                  <h3 className="mt-2 text-lg font-bold sm:text-xl">
                    {item.name}
                  </h3>

                  <p className="mt-3 line-clamp-2 min-h-12 text-sm leading-6 text-[#737373]">
                    {item.description}
                  </p>

                  {/* Price and Details */}
                  <div className="mt-5 flex flex-col gap-4 border-t border-[#EAEAEA] pt-5 sm:mt-6 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="text-xs text-[#737373]">Price per person</p>

                      <p className="text-xl font-bold text-[#252525]">
                        ৳{item.pricePerPerson}
                      </p>

                      <p className="mt-1 text-xs text-[#737373]">
                        Minimum {item.minGuests} guests
                      </p>
                    </div>

                    <Link
                      href={`/packages/${item._id}`}
                      className="primary-button inline-flex w-full items-center justify-center !px-5 !py-2.5 text-sm sm:w-auto"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="rounded-2xl border border-dashed border-[#EAEAEA] bg-[#FFF4E8] px-5 py-12 text-center sm:px-6 sm:py-14">
            <h3 className="text-lg font-bold sm:text-xl">
              No Packages Available Yet
            </h3>

            <p className="mt-3 text-sm text-[#737373]">
              Our catering packages will appear here soon.
            </p>
          </div>
        )}

        {/* View All Packages */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mt-9 text-center sm:mt-12"
        >
          <Link href="/packages" className="secondary-button">
            View All Catering Packages →
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
