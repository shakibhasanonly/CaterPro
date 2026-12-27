'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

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
    <section className="section-padding">
      <div className="container-shell">
        <div className="mb-12 text-center">
          <p className="text-sm font-bold uppercase tracking-[3px] text-[#F28C28]">
            Our Catering Services
          </p>

          <h2 className="mt-3 text-3xl font-bold md:text-4xl">
            Featured Catering Packages
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-[#737373]">
            Explore our catering packages and find the right option for your
            next special event.
          </p>
        </div>

        {loading ? (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-2xl bg-white"
              >
                <div className="h-60 bg-gray-200" />
                <div className="space-y-3 p-6">
                  <div className="h-4 w-1/3 rounded bg-gray-200" />
                  <div className="h-6 w-2/3 rounded bg-gray-200" />
                  <div className="h-12 rounded bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        ) : packages.length > 0 ? (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {packages.map(item => (
              <article
                key={item._id}
                className="surface-card overflow-hidden transition duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <div className="relative h-60 bg-[#FFF4E8]">
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  )}
                </div>

                <div className="p-6">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#F28C28]">
                    {item.category}
                  </p>

                  <h3 className="mt-2 text-xl font-bold">{item.name}</h3>

                  <p className="mt-3 line-clamp-2 min-h-12 text-sm leading-6 text-[#737373]">
                    {item.description}
                  </p>

                  <div className="mt-6 flex items-end justify-between border-t border-[#EAEAEA] pt-5">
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
                      className="primary-button !px-5 !py-2.5 text-sm"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#EAEAEA] bg-[#FFF4E8] px-6 py-14 text-center">
            <h3 className="text-xl font-bold">No Packages Available Yet</h3>

            <p className="mt-3 text-sm text-[#737373]">
              Our catering packages will appear here soon.
            </p>
          </div>
        )}

        <div className="mt-12 text-center">
          <Link href="/packages" className="secondary-button">
            View All Catering Packages →
          </Link>
        </div>
      </div>
    </section>
  );
}
