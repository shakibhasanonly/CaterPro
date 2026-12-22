'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

const filters = [
  'All Bookings',
  'Pending',
  'Confirmed',
  'Completed',
  'Rejected',
];

export default function CustomerBookingsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [activeFilter, setActiveFilter] = useState('All Bookings');

  useEffect(() => {
    if (!isPending && !session) {
      router.replace('/login');
    }
  }, [isPending, session, router]);

  if (isPending || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF9F3]">
        <p className="text-sm font-medium text-[#737373]">Loading...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF9F3]">
      <div className="container-shell py-8 md:py-10">
        <div className="grid gap-6 lg:grid-cols-[250px_1fr]">
          {/* Sidebar */}
          <aside className="h-fit rounded-2xl border border-[#EAEAEA] bg-white p-5">
            <h2 className="mb-5 text-lg font-bold text-[#252525]">
              Customer Dashboard
            </h2>

            <nav className="grid grid-cols-2 gap-2 lg:grid-cols-1">
              <Link
                href="/dashboard/customer"
                className="rounded-lg px-4 py-3 text-sm font-medium text-[#737373] transition hover:bg-[#FFF4E8] hover:text-[#F28C28]"
              >
                Overview
              </Link>

              <Link
                href="/dashboard/customer/bookings"
                className="rounded-lg bg-[#FFF4E8] px-4 py-3 text-sm font-semibold text-[#F28C28]"
              >
                My Bookings
              </Link>

              <Link
                href="/dashboard/customer/payments"
                className="rounded-lg px-4 py-3 text-sm font-medium text-[#737373] transition hover:bg-[#FFF4E8] hover:text-[#F28C28]"
              >
                Payment History
              </Link>

              <Link
                href="/dashboard/customer/profile"
                className="rounded-lg px-4 py-3 text-sm font-medium text-[#737373] transition hover:bg-[#FFF4E8] hover:text-[#F28C28]"
              >
                My Profile
              </Link>
            </nav>
          </aside>

          {/* Main Content */}
          <section className="min-w-0">
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="mb-1 text-sm font-medium text-[#F28C28]">
                  Customer Dashboard
                </p>
                <h1 className="text-2xl font-bold text-[#252525] md:text-3xl">
                  My Bookings
                </h1>
                <p className="mt-2 text-sm text-[#737373]">
                  Track and manage all your catering bookings.
                </p>
              </div>

              <Link
                href="/packages"
                className="inline-flex items-center justify-center rounded-xl bg-[#F28C28] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#DB7414]"
              >
                Explore Packages
              </Link>
            </div>

            {/* Booking Filters */}
            <div className="mb-6 overflow-x-auto rounded-xl border border-[#EAEAEA] bg-white p-2">
              <div className="flex min-w-max gap-2">
                {filters.map(filter => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveFilter(filter)}
                    className={`rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                      activeFilter === filter
                        ? 'bg-[#F28C28] text-white'
                        : 'text-[#737373] hover:bg-[#FFF4E8] hover:text-[#F28C28]'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            {/* Empty State */}
            <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-[#EAEAEA] bg-white px-5 py-12 text-center">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF4E8] text-3xl">
                📋
              </div>

              <h2 className="text-xl font-bold text-[#252525]">
                No Bookings Yet
              </h2>

              <p className="mt-2 max-w-md text-sm leading-6 text-[#737373]">
                You haven&apos;t made any catering bookings yet. Explore our
                packages and find the perfect catering service for your event.
              </p>

              <Link
                href="/packages"
                className="mt-6 rounded-xl bg-[#F28C28] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#DB7414]"
              >
                Browse Catering Packages
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
