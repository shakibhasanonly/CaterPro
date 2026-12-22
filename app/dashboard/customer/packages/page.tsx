'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

interface CateringPackage {
  _id: string;
  name: string;
  description: string;
  category: string;
  image: string;
  pricePerPerson: number;
  minGuests: number;
  menuItems: string[];
  additionalInfo?: string;
  isActive: boolean;
}

interface Pagination {
  currentPage: number;
  totalPages: number;
  totalPackages: number;
  limit: number;
}

interface PackagesResponse {
  success: boolean;
  message?: string;
  data: CateringPackage[];
  pagination: Pagination;
}

const API_URL = 'http://localhost:5000/api/packages';

const categories = ['Wedding', 'Corporate', 'Birthday', 'Outdoor', 'Family'];

export default function CustomerPackagesPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    totalPages: 0,
    totalPackages: 0,
    limit: 9,
  });

  // Fetch Packages
  const fetchPackages = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const params = new URLSearchParams({
        search,
        category,
        sort,
        page: String(page),
        limit: '9',
      });

      const response = await fetch(`${API_URL}?${params.toString()}`);

      if (!response.ok) {
        throw new Error('Failed to load catering packages.');
      }

      const result: PackagesResponse = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Could not load packages.');
      }

      setPackages(result.data || []);

      setPagination(
        result.pagination || {
          currentPage: 1,
          totalPages: 0,
          totalPackages: 0,
          limit: 9,
        },
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.',
      );

      setPackages([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, sort, page]);

  // Authentication Protection
  useEffect(() => {
    if (!isPending && !session) {
      router.replace('/login');
    }
  }, [isPending, session, router]);

  // Load Packages
  useEffect(() => {
    if (isPending || !session) return;

    const timer = window.setTimeout(() => {
      void fetchPackages();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPending, session, fetchPackages]);

  // Search Handler
  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  // Category Handler
  const handleCategory = (value: string) => {
    setCategory(value);
    setPage(1);
  };

  // Clear Filters
  const clearFilters = () => {
    setSearch('');
    setCategory('');
    setSort('newest');
    setPage(1);
  };

  if (isPending || !session) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-[#F28C28]" />
          <p className="mt-4 text-sm text-gray-500">Loading your account...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF9F3]">
      <div className="container-shell py-8 md:py-12">
        {/* Page Header */}
        <div className="mb-8">
          <Link
            href="/dashboard/customer"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#F28C28]"
          >
            <span aria-hidden="true">←</span>
            Back to Dashboard
          </Link>

          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#F28C28]">
                Explore CaterPro
              </p>

              <h1 className="text-3xl font-bold text-[#252525] md:text-4xl">
                Catering Packages
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500 md:text-base">
                Discover the perfect catering package for your special event.
                Choose a package that matches your taste and budget.
              </p>
            </div>

            <Link
              href="/dashboard/customer/bookings"
              className="inline-flex w-fit items-center justify-center rounded-lg border border-[#F28C28] px-5 py-3 text-sm font-semibold text-[#F28C28] transition hover:bg-orange-50"
            >
              My Bookings
            </Link>
          </div>
        </div>

        {/* Search and Filters */}
        <section className="mb-8 rounded-2xl border border-[#F1E8DF] bg-white p-4 shadow-sm md:p-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label
                htmlFor="package-search"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Search Packages
              </label>

              <input
                id="package-search"
                type="search"
                value={search}
                onChange={event => handleSearch(event.target.value)}
                placeholder="Search by package name..."
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#F28C28] focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <div>
              <label
                htmlFor="package-category"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Category
              </label>

              <select
                id="package-category"
                value={category}
                onChange={event => handleCategory(event.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#F28C28]"
              >
                <option value="">All Categories</option>

                {categories.map(item => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="package-sort"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Sort By
              </label>

              <select
                id="package-sort"
                value={sort}
                onChange={event => {
                  setSort(event.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#F28C28]"
              >
                <option value="newest">Newest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-gray-500">
              {pagination.totalPackages} packages found
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="text-sm font-semibold text-[#F28C28] transition hover:text-[#DB7414]"
            >
              Clear Filters
            </button>
          </div>
        </section>

        {/* Loading State */}
        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-2xl border border-gray-100 bg-white"
              >
                <div className="h-52 bg-gray-200" />

                <div className="space-y-3 p-5">
                  <div className="h-5 w-2/3 rounded bg-gray-200" />
                  <div className="h-4 w-full rounded bg-gray-100" />
                  <div className="h-4 w-1/2 rounded bg-gray-100" />
                  <div className="h-10 rounded bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-100 bg-white px-6 py-12 text-center">
            <h2 className="text-xl font-bold text-gray-800">
              Unable to Load Packages
            </h2>

            <p className="mt-2 text-sm text-gray-500">{error}</p>

            <button
              type="button"
              onClick={() => void fetchPackages()}
              className="mt-5 rounded-lg bg-[#F28C28] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#DB7414]"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Package Grid */}
        {!loading && !error && packages.length > 0 && (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {packages.map(item => (
                <article
                  key={item._id}
                  className="group overflow-hidden rounded-2xl border border-[#F1E8DF] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* Package Image */}
                  <div className="relative h-52 overflow-hidden bg-[#FFF4E8]">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-5xl">
                        🍽️
                      </div>
                    )}

                    <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#F28C28] shadow-sm">
                      {item.category}
                    </span>
                  </div>

                  {/* Package Information */}
                  <div className="p-5">
                    <h2 className="text-xl font-bold text-[#252525]">
                      {item.name}
                    </h2>

                    <p className="mt-2 min-h-12 text-sm leading-6 text-gray-500">
                      {item.description}
                    </p>

                    {/* Price and Guests */}
                    <div className="mt-4 grid grid-cols-2 gap-3 border-y border-gray-100 py-4">
                      <div>
                        <p className="text-xs text-gray-400">
                          Price Per Person
                        </p>

                        <p className="mt-1 text-lg font-bold text-[#F28C28]">
                          ৳{item.pricePerPerson.toLocaleString('en-BD')}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400">Minimum Guests</p>

                        <p className="mt-1 text-lg font-bold text-[#252525]">
                          {item.minGuests}
                        </p>
                      </div>
                    </div>

                    {/* Menu Highlights */}
                    {item.menuItems?.length > 0 && (
                      <div className="mt-4">
                        <p className="mb-2 text-sm font-semibold text-gray-700">
                          Menu Highlights
                        </p>

                        <div className="flex flex-wrap gap-2">
                          {item.menuItems.slice(0, 3).map((menu, index) => (
                            <span
                              key={`${menu}-${index}`}
                              className="rounded-full bg-[#FFF4E8] px-3 py-1 text-xs text-gray-600"
                            >
                              {menu}
                            </span>
                          ))}

                          {item.menuItems.length > 3 && (
                            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-500">
                              +{item.menuItems.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Details Button */}
                    <Link
                      href={`/packages/${item._id}`}
                      className="mt-5 flex w-full items-center justify-center rounded-lg bg-[#F28C28] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#DB7414]"
                    >
                      View Package Details
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage(current => current - 1)}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-[#F28C28] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="text-sm text-gray-600">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage(current => current + 1)}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-[#F28C28] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}

        {/* Empty State */}
        {!loading && !error && packages.length === 0 && (
          <div className="rounded-2xl border border-[#F1E8DF] bg-white px-6 py-16 text-center">
            <div className="text-5xl">🍽️</div>

            <h2 className="mt-5 text-2xl font-bold text-[#252525]">
              No Packages Found
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              We couldn&apos;t find any catering packages matching your search.
              Try changing your filters or check back later.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-6 rounded-lg bg-[#F28C28] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#DB7414]"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
