'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

type PackageItem = {
  _id: string;
  name: string;
  category: string;
  pricePerPerson: number;
  isActive: boolean;
};

type BookingItem = {
  _id: string;
  bookingStatus: string;
};

export default function ManagerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPackages = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const { data: tokenData, error: tokenError } = await authClient.token();

      if (tokenError || !tokenData?.token) {
        throw new Error('Authentication token not found. Please login again.');
      }

      const headers = {
        Authorization: `Bearer ${tokenData.token}`,
      };

      // Fetch manager packages
      const response = await fetch(
        'http://localhost:5000/api/manager/packages',
        {
          headers,
          cache: 'no-store',
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        if (response.status === 401 || response.status === 403) {
          throw new Error(
            'Manager/Admin access is required to view these packages.',
          );
        }

        throw new Error(result.message || 'Failed to load packages.');
      }

      setPackages(Array.isArray(result.data) ? result.data : []);

      // Fetch manager bookings
      const bookingResponse = await fetch(
        'http://localhost:5000/api/bookings',
        {
          headers,
          cache: 'no-store',
        },
      );

      const bookingResult = await bookingResponse.json();

      if (!bookingResponse.ok || !bookingResult.success) {
        throw new Error(
          bookingResult.message || 'Failed to load booking statistics.',
        );
      }

      setBookings(Array.isArray(bookingResult.data) ? bookingResult.data : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to the server. Please try again.',
      );
      setPackages([]);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace('/login');
      return;
    }

    const userRole = (
      session.user as typeof session.user & {
        role?: string;
      }
    ).role;

    if (userRole === 'customer') {
      router.replace('/dashboard/customer');
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || !session) return;

    const timer = window.setTimeout(() => {
      void fetchPackages();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPending, session, fetchPackages]);

  const activePackages = packages.filter(item => item.isActive !== false);

  const pendingBookings = bookings.filter(
    booking => booking.bookingStatus === 'pending',
  );

  const stats = [
    {
      label: 'Total Packages',
      value: packages.length,
      icon: '📦',
      color: 'bg-orange-50 text-orange-600',
    },
    {
      label: 'Active Packages',
      value: activePackages.length,
      icon: '✅',
      color: 'bg-green-50 text-green-600',
    },
    {
      label: 'Total Bookings',
      value: bookings.length,
      icon: '📅',
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Pending Bookings',
      value: pendingBookings.length,
      icon: '⏳',
      color: 'bg-yellow-50 text-yellow-700',
    },
  ];

  if (isPending || !session) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF9F3]">
      <div className="container-shell py-8">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-medium text-orange-600">
              Manager Panel
            </p>
            <h1 className="text-2xl font-bold text-[#252525] sm:text-3xl">
              Manager Dashboard
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Manage your catering packages and booking activities.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => void fetchPackages()}
              disabled={loading}
              className="secondary-button inline-flex items-center justify-center disabled:opacity-50"
            >
              ↻ Refresh
            </button>

            <Link
              href="/dashboard/manager/packages"
              className="primary-button inline-flex items-center justify-center"
            >
              + Manage Packages
            </Link>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          {/* Sidebar */}
          <aside className="h-fit rounded-2xl border border-[#F1E8DF] bg-white p-4">
            <div className="mb-5 border-b border-gray-100 px-3 pb-4">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                Workspace
              </p>
              <h2 className="mt-1 font-bold text-[#252525]">Manager Menu</h2>
            </div>

            <nav className="grid grid-cols-2 gap-2 lg:grid-cols-1">
              <Link
                href="/dashboard/manager"
                className="rounded-xl bg-orange-50 px-4 py-3 text-sm font-semibold text-orange-600"
              >
                🏠 Overview
              </Link>

              <Link
                href="/dashboard/manager/packages"
                className="rounded-xl px-4 py-3 text-sm text-gray-600 transition hover:bg-orange-50 hover:text-orange-600"
              >
                📦 Package Management
              </Link>

              <Link
                href="/dashboard/manager/bookings"
                className="rounded-xl px-4 py-3 text-sm text-gray-600 transition hover:bg-orange-50 hover:text-orange-600"
              >
                📅 Booking Management
              </Link>

              <Link
                href="/dashboard/manager/events"
                className="rounded-xl px-4 py-3 text-sm text-gray-600 transition hover:bg-orange-50 hover:text-orange-600"
              >
                🎉 Event Management
              </Link>

              <Link
                href="/dashboard/manager/payments"
                className="rounded-xl px-4 py-3 text-sm text-gray-600 transition hover:bg-orange-50 hover:text-orange-600"
              >
                💳 Payment Overview
              </Link>

              <Link
                href="/dashboard/manager/profile"
                className="rounded-xl px-4 py-3 text-sm text-gray-600 transition hover:bg-orange-50 hover:text-orange-600"
              >
                👤 My Profile
              </Link>
            </nav>

            <div className="mt-6 rounded-xl bg-[#FFF4E8] p-4">
              <p className="text-sm font-semibold text-[#252525]">Need help?</p>
              <p className="mt-1 text-xs leading-5 text-gray-500">
                Contact CaterPro support if you need assistance.
              </p>
              <Link
                href="/contact"
                className="mt-3 inline-block text-sm font-semibold text-orange-600 hover:underline"
              >
                Contact Support →
              </Link>
            </div>
          </aside>

          {/* Main Content */}
          <section className="min-w-0 space-y-6">
            <div className="rounded-2xl bg-[#252525] p-6 text-white sm:p-8">
              <p className="text-sm text-orange-300">Welcome back!</p>
              <h2 className="mt-2 text-2xl font-bold">{session.user.name}</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-gray-300">
                Keep track of your packages, manage customer bookings, and
                organize your catering services from one place.
              </p>
              <Link
                href="/dashboard/manager/packages"
                className="mt-5 inline-flex rounded-lg bg-[#F28C28] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#DB7414]"
              >
                Manage Your Packages →
              </Link>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map(stat => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#F1E8DF] bg-white p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm text-gray-500">{stat.label}</p>
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg ${stat.color}`}
                    >
                      {stat.icon}
                    </span>
                  </div>

                  <p className="mt-4 text-3xl font-bold text-[#252525]">
                    {loading ? '—' : stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Recent Packages */}
            <div className="overflow-hidden rounded-2xl border border-[#F1E8DF] bg-white">
              <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-bold text-[#252525]">
                    Your Recent Packages
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Packages created by your account.
                  </p>
                </div>

                <Link
                  href="/dashboard/manager/packages"
                  className="text-sm font-semibold text-orange-600 hover:underline"
                >
                  View All Packages →
                </Link>
              </div>

              {loading ? (
                <div className="space-y-3 p-5">
                  {[1, 2, 3].map(item => (
                    <div
                      key={item}
                      className="h-16 animate-pulse rounded-xl bg-gray-100"
                    />
                  ))}
                </div>
              ) : error ? (
                <div className="p-8 text-center">
                  <p className="text-sm text-red-600">{error}</p>
                  <button
                    onClick={() => void fetchPackages()}
                    className="mt-4 rounded-lg bg-orange-500 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600"
                  >
                    Try Again
                  </button>
                </div>
              ) : packages.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 text-3xl">
                    📦
                  </div>
                  <h3 className="mt-4 font-semibold text-[#252525]">
                    No Packages Yet
                  </h3>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                    You have not created any catering packages yet. Create your
                    first package to get started.
                  </p>
                  <Link
                    href="/dashboard/manager/packages"
                    className="primary-button mt-5 inline-flex"
                  >
                    + Create Your First Package
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {packages.slice(0, 5).map(item => (
                    <div
                      key={item._id}
                      className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
                    >
                      <div>
                        <h3 className="font-semibold text-[#252525]">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                          {item.category} · ৳
                          {item.pricePerPerson.toLocaleString('en-BD')} / person
                        </p>
                      </div>

                      <span
                        className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                          item.isActive !== false
                            ? 'bg-green-50 text-green-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {item.isActive !== false ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
