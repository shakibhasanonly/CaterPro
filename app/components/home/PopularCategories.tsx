'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';

type Category = {
  _id: string;
  name: string;
  description: string;
  image?: string;
  icon?: string;
};

type CategoryResponse = {
  success: boolean;
  message?: string;
  data?: Category[];
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const displayNames: Record<string, string> = {
  Wedding: 'Wedding Catering',
  Corporate: 'Corporate Events',
  Birthday: 'Birthday Parties',
  Outdoor: 'Outdoor Events',
  Family: 'Family Gatherings',
};

export default function PopularCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_URL}/api/categories`, {
          cache: 'no-store',
        });

        const result: CategoryResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Failed to fetch categories');
        }

        setCategories(Array.isArray(result.data) ? result.data : []);
      } catch (err) {
        console.error('Categories fetch error:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    void fetchCategories();
  }, []);

  return (
    <section className="overflow-hidden bg-[#FAFCFE] py-14 sm:py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="mb-10 text-center"
        >
          <span className="text-sm font-semibold uppercase tracking-[0.2em] text-[#C47B32]">
            Explore Our Services
          </span>

          <h2 className="mt-3 text-3xl font-bold text-[#173B57] md:text-4xl">
            Popular Catering Categories
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-600 md:text-base">
            Discover catering services for every special occasion and
            celebration.
          </p>
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-2xl border border-gray-100 bg-white p-6"
              >
                <div className="mx-auto h-14 w-14 rounded-full bg-gray-200" />
                <div className="mx-auto mt-5 h-5 w-3/4 rounded bg-gray-200" />
                <div className="mt-3 h-12 rounded bg-gray-100" />
              </div>
            ))}
          </div>
        ) : error ? (
          <p className="rounded-xl bg-white p-6 text-center text-sm text-red-500">
            Categories could not be loaded. Please try again later.
          </p>
        ) : categories.length === 0 ? (
          <p className="rounded-xl bg-white p-6 text-center text-sm text-gray-500">
            No catering categories are available right now.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {categories.map((category, index) => (
              <motion.div
                key={category._id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: shouldReduceMotion ? 0 : index * 0.08,
                }}
                whileHover={shouldReduceMotion ? undefined : { y: -5 }}
              >
                <Link
                  href={`/packages?category=${encodeURIComponent(category.name)}`}
                  className="group block h-full rounded-2xl border border-gray-100 bg-white p-6 text-center shadow-sm transition duration-300 hover:border-[#F28C28]/40 hover:shadow-lg"
                >
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF4E8] text-3xl transition duration-300 group-hover:bg-[#F28C28]">
                    {category.icon || '🍽️'}
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-[#173B57] transition group-hover:text-[#C47B32]">
                    {displayNames[category.name] || category.name}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-gray-500">
                    {category.description}
                  </p>

                  <span className="mt-5 inline-block text-sm font-semibold text-[#C47B32]">
                    Explore Packages →
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
