'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

interface Booking {
  _id: string;
  packageName: string;
  packageImage?: string;
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  totalAmount: number;
  bookingStatus: 'pending' | 'confirmed' | 'rejected';
  eventStatus: string;
  paymentStatus: string;
  createdAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const menuItems = [
  { name: 'Overview', href: '/dashboard/customer', icon: '▦' },
  { name: 'My Bookings', href: '/dashboard/customer/bookings', icon: '▤' },
  { name: 'Payment History', href: '/dashboard/customer/payments', icon: '৳' },
  { name: 'My Profile', href: '/dashboard/customer/profile', icon: '♙' },
];

export default function CustomerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const getBookings = useCallback(async (signal?: AbortSignal) => {
    try {
      setError('');

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error('Session expired. Please login again.');
      }

      const response = await fetch(`${API_URL}/api/bookings`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${data.token}`,
        },
        cache: 'no-store',
        signal,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load bookings.');
      }

      setBookings(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      if (signal?.aborted) return;

      const message =
        err instanceof Error
          ? err.message
          : 'Something went wrong while loading bookings.';

      setError(message);
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace('/login');
      return;
    }

    const controller = new AbortController();

    queueMicrotask(() => {
      if (!controller.signal.aborted) {
        getBookings(controller.signal);
      }
    });

    return () => controller.abort();
  }, [session, isPending, router, getBookings]);

  const formatAmount = (amount: number) =>
    `৳${Number(amount || 0).toLocaleString('en-BD')}`;

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable';
    }

    return parsedDate.toLocaleDateString('en-BD', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatStatus = (status: string) =>
    status
      .replaceAll('_', ' ')
      .replace(/\b\w/g, letter => letter.toUpperCase());

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'confirmed':
      case 'completed':
      case 'paid':
        return 'bg-green-100 text-green-700';
      case 'rejected':
      case 'failed':
        return 'bg-red-100 text-red-700';
      case 'preparation':
        return 'bg-amber-100 text-amber-700';
      case 'in_progress':
        return 'bg-purple-100 text-purple-700';
      default:
        return 'bg-yellow-100 text-yellow-700';
    }
  };

  const totalPaid = bookings
    .filter(booking => booking.paymentStatus === 'paid')
    .reduce((total, booking) => total + Number(booking.totalAmount || 0), 0);

  const stats = [
    {
      title: 'Total Bookings',
      value: bookings.length.toString(),
      icon: '📋',
      color: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Pending Bookings',
      value: bookings
        .filter(b => b.bookingStatus === 'pending')
        .length.toString(),
      icon: '⏳',
      color: 'bg-amber-50 text-amber-600',
    },
    {
      title: 'Completed Events',
      value: bookings
        .filter(b => b.eventStatus === 'completed')
        .length.toString(),
      icon: '🎉',
      color: 'bg-green-50 text-green-600',
    },
    {
      title: 'Total Amount Paid',
      value: formatAmount(totalPaid),
      icon: '💳',
      color: 'bg-purple-50 text-purple-600',
    },
  ];

  const recentBookings = [...bookings]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 3);

  if (isPending || !session) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#FFF4E8] px-4">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#F28C28] border-t-transparent" />
          <p className="mt-4 text-sm text-[#737373]">
            Loading your dashboard...
          </p>
        </div>
      </main>
    );
  }

  const user = session.user;

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#FAFAFA]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Welcome Header */}
        <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wider text-[#F28C28] sm:text-sm">
              CUSTOMER DASHBOARD
            </p>

            <h1 className="mt-2 break-words text-2xl font-bold text-[#252525] sm:text-3xl">
              Welcome back, {user.name || 'Customer'}!
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#737373]">
              Manage your bookings and make every occasion special.
            </p>
          </div>

          <Link
            href="/packages"
            className="inline-flex w-full items-center justify-center rounded-lg bg-[#F28C28] px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-[#DB7414] sm:w-auto"
          >
            Explore Catering Packages
            <span className="ml-2">→</span>
          </Link>
        </div>

        <div className="grid min-w-0 gap-5 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-6">
          {/* Sidebar */}
          <aside className="h-fit min-w-0 rounded-2xl border border-[#EAEAEA] bg-white p-4">
            <div className="mb-4 border-b border-[#EAEAEA] px-2 pb-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A0A0A0]">
                Menu
              </p>

              <p className="mt-2 font-bold text-[#252525]">My Account</p>
            </div>

            <nav className="grid grid-cols-2 gap-2 lg:grid-cols-1">
              {menuItems.map((item, index) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex min-w-0 items-center gap-2 rounded-lg px-3 py-3 text-xs font-semibold transition sm:gap-3 sm:px-4 sm:text-sm ${
                    index === 0
                      ? 'bg-[#FFF4E8] text-[#DB7414]'
                      : 'text-[#737373] hover:bg-[#FFF4E8] hover:text-[#DB7414]'
                  }`}
                >
                  <span className="shrink-0 text-lg">{item.icon}</span>
                  <span className="min-w-0">{item.name}</span>
                </Link>
              ))}
            </nav>

            <div className="mt-4 rounded-xl bg-[#FFF4E8] p-3 sm:mt-6 sm:p-4">
              <p className="text-sm font-bold text-[#252525]">
                Need assistance?
              </p>

              <p className="mt-1 text-xs leading-5 text-[#737373]">
                We are here to help you plan your perfect event.
              </p>

              <Link
                href="/contact"
                className="mt-2 inline-block text-sm font-bold text-[#DB7414] hover:underline sm:mt-3"
              >
                Contact Us →
              </Link>
            </div>
          </aside>

          {/* Dashboard Content */}
          <div className="min-w-0 space-y-5 sm:space-y-6">
            {/* Statistics */}
            <section>
              <h2 className="mb-4 text-lg font-bold text-[#252525]">
                Overview
              </h2>

              {loading ? (
                <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4 sm:gap-4">
                  {[1, 2, 3, 4].map(item => (
                    <div
                      key={item}
                      className="h-28 animate-pulse rounded-2xl bg-white"
                    />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4 sm:gap-4">
                  {stats.map(stat => (
                    <div
                      key={stat.title}
                      className="min-w-0 rounded-2xl border border-[#EAEAEA] bg-white p-4 transition hover:-translate-y-1 hover:shadow-md sm:p-5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm text-[#737373]">{stat.title}</p>

                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg ${stat.color}`}
                        >
                          {stat.icon}
                        </span>
                      </div>

                      <p className="mt-4 break-words text-2xl font-bold text-[#252525]">
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Recent Bookings */}
            <section className="min-w-0 rounded-2xl border border-[#EAEAEA] bg-white p-4 sm:p-6">
              <div className="flex flex-col justify-between gap-3 min-[480px]:flex-row min-[480px]:items-center">
                <div>
                  <h2 className="text-lg font-bold text-[#252525]">
                    Recent Bookings
                  </h2>

                  <p className="mt-1 text-sm text-[#737373]">
                    Track your latest catering bookings.
                  </p>
                </div>

                <Link
                  href="/dashboard/customer/bookings"
                  className="text-sm font-bold text-[#F28C28] hover:text-[#DB7414]"
                >
                  View All →
                </Link>
              </div>

              {loading ? (
                <div className="mt-6 space-y-3">
                  {[1, 2].map(item => (
                    <div
                      key={item}
                      className="h-24 animate-pulse rounded-xl bg-[#FAFAFA]"
                    />
                  ))}
                </div>
              ) : error ? (
                <div className="px-2 py-10 text-center">
                  <p className="text-sm text-red-600">{error}</p>

                  <button
                    type="button"
                    onClick={() => {
                      setLoading(true);
                      getBookings();
                    }}
                    className="mt-4 rounded-lg bg-[#F28C28] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#DB7414]"
                  >
                    Try Again
                  </button>
                </div>
              ) : recentBookings.length === 0 ? (
                <div className="px-1 py-10 text-center sm:py-12">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF4E8] text-3xl">
                    📋
                  </div>

                  <h3 className="mt-4 font-bold text-[#252525]">
                    No Bookings Yet
                  </h3>

                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#737373]">
                    You haven&apos;t made any catering bookings yet. Explore our
                    packages and plan your next event.
                  </p>

                  <Link
                    href="/packages"
                    className="mt-5 inline-flex rounded-lg bg-[#F28C28] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#DB7414]"
                  >
                    Browse Packages
                  </Link>
                </div>
              ) : (
                <div className="mt-5 space-y-3">
                  {recentBookings.map(booking => (
                    <article
                      key={booking._id}
                      className="flex min-w-0 flex-col gap-3 rounded-xl border border-[#EAEAEA] p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <h3 className="break-words font-bold text-[#252525]">
                          {booking.packageName}
                        </h3>

                        <p className="mt-1 text-xs text-[#737373]">
                          {formatDate(booking.eventDate)} · {booking.guestCount}{' '}
                          guests
                        </p>

                        <p className="mt-1 break-words text-xs text-[#737373]">
                          {booking.eventLocation}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(booking.bookingStatus)}`}
                          >
                            {formatStatus(booking.bookingStatus)}
                          </span>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(booking.eventStatus)}`}
                          >
                            {formatStatus(booking.eventStatus)}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#EAEAEA] pt-3 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                        <p className="font-bold text-[#F28C28]">
                          {formatAmount(booking.totalAmount)}
                        </p>

                        <Link
                          href="/dashboard/customer/bookings"
                          className="text-sm font-semibold text-[#DB7414] hover:underline"
                        >
                          View Details →
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Quick Actions */}
            <section className="grid min-w-0 gap-3 sm:grid-cols-2 sm:gap-4">
              <Link
                href="/packages"
                className="min-w-0 rounded-2xl border border-[#EAEAEA] bg-white p-4 transition hover:border-[#F28C28] hover:shadow-sm sm:p-5"
              >
                <span className="text-2xl">🍽️</span>

                <h3 className="mt-3 font-bold text-[#252525]">
                  Explore Packages
                </h3>

                <p className="mt-1 text-sm leading-6 text-[#737373]">
                  Find the perfect catering package for your event.
                </p>
              </Link>

              <Link
                href="/contact"
                className="min-w-0 rounded-2xl border border-[#EAEAEA] bg-white p-4 transition hover:border-[#F28C28] hover:shadow-sm sm:p-5"
              >
                <span className="text-2xl">💬</span>

                <h3 className="mt-3 font-bold text-[#252525]">Get Support</h3>

                <p className="mt-1 text-sm leading-6 text-[#737373]">
                  Have questions? Get in touch with our team.
                </p>
              </Link>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
