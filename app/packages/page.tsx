'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

interface MenuItem {
  name: string;
  description: string;
  category: string;
  image?: string;
}

type SavedMenuItem = string | MenuItem;

interface CateringPackage {
  _id: string;
  name: string;
  description: string;
  category: string;
  image: string;
  pricePerPerson: number;
  minGuests: number;
  menuItems: SavedMenuItem[];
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

const API_URL = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/packages`;

const categories = ['Wedding', 'Corporate', 'Birthday', 'Outdoor', 'Family'];

export default function PublicPackagesPage() {
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    totalPages: 0,
    totalPackages: 0,
    limit: 9,
  });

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

      if (minPrice.trim()) {
        params.set('minPrice', minPrice);
      }

      if (maxPrice.trim()) {
        params.set('maxPrice', maxPrice);
      }

      const response = await fetch(`${API_URL}?${params.toString()}`, {
        cache: 'no-store',
      });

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
  }, [search, category, minPrice, maxPrice, sort, page]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchPackages();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [fetchPackages]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleCategory = (value: string) => {
    setCategory(value);
    setPage(1);
  };

  const handleMinPrice = (value: string) => {
    setMinPrice(value);
    setPage(1);
  };

  const handleMaxPrice = (value: string) => {
    setMaxPrice(value);
    setPage(1);
  };

  const clearFilters = () => {
    setSearch('');
    setCategory('');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
    setPage(1);
  };

  const getMenuItemName = (menu: SavedMenuItem): string => {
    return typeof menu === 'string' ? menu : menu.name;
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#FFF9F3]">
      <div className="container-shell py-8 sm:py-10 md:py-12">
        {/* Page Header */}
        <div className="mb-7 sm:mb-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#F28C28] sm:text-sm">
            Explore CaterPro
          </p>

          <h1 className="break-words text-2xl font-bold text-[#252525] sm:text-3xl md:text-4xl">
            Catering Packages
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500 sm:text-base">
            Discover the perfect catering package for your special event. Choose
            a package that matches your taste and budget.
          </p>
        </div>

        {/* Search and Filters */}
        <section className="mb-7 rounded-2xl border border-[#F1E8DF] bg-white p-4 shadow-sm sm:mb-8 sm:p-5 md:p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {/* Search */}
            <div className="min-w-0">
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
                placeholder="Package name..."
                className="w-full min-w-0 rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#F28C28] focus:ring-2 focus:ring-orange-100"
              />
            </div>

            {/* Category */}
            <div className="min-w-0">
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
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#F28C28] focus:ring-2 focus:ring-orange-100"
              >
                <option value="">All Categories</option>

                {categories.map(item => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* Minimum Price */}
            <div className="min-w-0">
              <label
                htmlFor="min-price"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Minimum Price (৳)
              </label>

              <input
                id="min-price"
                type="number"
                min="0"
                value={minPrice}
                onChange={event => handleMinPrice(event.target.value)}
                placeholder="Min price"
                className="w-full min-w-0 rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#F28C28] focus:ring-2 focus:ring-orange-100"
              />
            </div>

            {/* Maximum Price */}
            <div className="min-w-0">
              <label
                htmlFor="max-price"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Maximum Price (৳)
              </label>

              <input
                id="max-price"
                type="number"
                min="0"
                value={maxPrice}
                onChange={event => handleMaxPrice(event.target.value)}
                placeholder="Max price"
                className="w-full min-w-0 rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#F28C28] focus:ring-2 focus:ring-orange-100"
              />
            </div>

            {/* Sorting */}
            <div className="min-w-0">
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
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#F28C28] focus:ring-2 focus:ring-orange-100"
              >
                <option value="newest">Newest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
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
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-2xl border border-gray-100 bg-white"
              >
                <div className="h-48 bg-gray-200 sm:h-52" />

                <div className="space-y-3 p-4 sm:p-5">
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
          <div className="rounded-2xl border border-red-100 bg-white px-4 py-12 text-center sm:px-6">
            <h2 className="text-lg font-bold text-gray-800 sm:text-xl">
              Unable to Load Packages
            </h2>

            <p className="mt-2 break-words text-sm text-gray-500">{error}</p>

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
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {packages.map(item => (
                <article
                  key={item._id}
                  className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#F1E8DF] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* Package Image */}
                  <div className="relative h-48 w-full shrink-0 overflow-hidden bg-[#FFF4E8] sm:h-52">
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

                    <span className="absolute left-3 top-3 max-w-[85%] truncate rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#F28C28] shadow-sm sm:left-4 sm:top-4">
                      {item.category}
                    </span>
                  </div>

                  {/* Package Information */}
                  <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
                    <h2 className="break-words text-lg font-bold text-[#252525] sm:text-xl">
                      {item.name}
                    </h2>

                    <p className="mt-2 min-h-12 break-words text-sm leading-6 text-gray-500">
                      {item.description}
                    </p>

                    {/* Price and Guests */}
                    <div className="mt-4 grid grid-cols-2 gap-3 border-y border-gray-100 py-4">
                      <div className="min-w-0">
                        <p className="text-xs text-gray-400">
                          Price Per Person
                        </p>

                        <p className="mt-1 break-words text-base font-bold text-[#F28C28] sm:text-lg">
                          ৳
                          {Number(item.pricePerPerson || 0).toLocaleString(
                            'en-BD',
                          )}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs text-gray-400">Minimum Guests</p>

                        <p className="mt-1 text-base font-bold text-[#252525] sm:text-lg">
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
                              key={`${getMenuItemName(menu)}-${index}`}
                              className="max-w-full break-words rounded-full bg-[#FFF4E8] px-3 py-1 text-xs text-gray-600"
                            >
                              {getMenuItemName(menu)}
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
                      className="mt-auto flex w-full items-center justify-center rounded-lg bg-[#F28C28] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#DB7414] sm:mt-5"
                    >
                      View Package Details
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:mt-10">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage(current => current - 1)}
                  className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-[#F28C28] disabled:cursor-not-allowed disabled:opacity-40 sm:px-4 sm:text-sm"
                >
                  Previous
                </button>

                <span className="text-center text-xs text-gray-600 sm:text-sm">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage(current => current + 1)}
                  className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-[#F28C28] disabled:cursor-not-allowed disabled:opacity-40 sm:px-4 sm:text-sm"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}

        {/* Empty State */}
        {!loading && !error && packages.length === 0 && (
          <div className="rounded-2xl border border-[#F1E8DF] bg-white px-4 py-14 text-center sm:px-6 sm:py-16">
            <div className="text-5xl">🍽️</div>

            <h2 className="mt-5 text-xl font-bold text-[#252525] sm:text-2xl">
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
