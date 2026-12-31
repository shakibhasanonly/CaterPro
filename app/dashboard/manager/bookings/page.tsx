'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';

interface Booking {
  _id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  managerId: string;
  packageId: string;
  packageName: string;
  packageImage?: string;
  pricePerPerson: number;
  eventDate: string | Date;
  eventLocation: string;
  guestCount: number;
  specialInstructions?: string;
  totalAmount: number;
  bookingStatus: 'pending' | 'confirmed' | 'rejected';
  eventStatus: 'not_started' | 'preparation' | 'in_progress' | 'completed';
  paymentStatus: 'unpaid' | 'pending' | 'paid' | 'failed' | 'refunded';
  createdAt: string | Date;
}

type FilterType = 'all' | 'pending' | 'confirmed' | 'completed' | 'rejected';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const formatDate = (date: string | Date) => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Date unavailable';
  }

  return parsedDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const formatAmount = (amount: number) =>
  `৳${Number(amount || 0).toLocaleString('en-BD')}`;

const statusStyle = (status: string) => {
  switch (status) {
    case 'confirmed':
    case 'completed':
    case 'paid':
      return 'bg-green-100 text-green-700';

    case 'pending':
    case 'preparation':
    case 'in_progress':
      return 'bg-amber-100 text-amber-700';

    case 'rejected':
    case 'failed':
      return 'bg-red-100 text-red-700';

    default:
      return 'bg-gray-100 text-gray-700';
  }
};

const readableStatus = (status: string) =>
  status.replaceAll('_', ' ').replace(/\b\w/g, char => char.toUpperCase());

export default function ManagerBookingsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>('all');

  const getToken = async () => {
    const { data, error } = await authClient.token();

    if (error || !data?.token) {
      throw new Error('Session expired. Please login again.');
    }

    return data.token;
  };

  // Fetch manager bookings
  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);

      const token = await getToken();

      const response = await fetch(`${API_URL}/api/bookings`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load bookings.');
      }

      setBookings(Array.isArray(result.data) ? result.data : []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to load bookings.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Authentication and role protection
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

    if (userRole !== 'manager' && userRole !== 'admin') {
      router.replace('/dashboard/customer');
    }
  }, [isPending, session, router]);

  // Load data after authentication
  useEffect(() => {
    if (isPending || !session) return;

    const userRole = (
      session.user as typeof session.user & {
        role?: string;
      }
    ).role;

    if (userRole !== 'manager' && userRole !== 'admin') return;

    const timer = window.setTimeout(() => {
      void fetchBookings();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPending, session, fetchBookings]);

  // Accept or reject booking
  const handleBookingAction = async (
    booking: Booking,
    bookingStatus: 'confirmed' | 'rejected',
  ) => {
    const action = bookingStatus === 'confirmed' ? 'accept' : 'reject';

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this booking from ${booking.customerName}?`,
    );

    if (!confirmed) return;

    try {
      setProcessingId(booking._id);

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/bookings/${booking._id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ bookingStatus }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || `Failed to ${action} booking.`);
      }

      toast.success(
        bookingStatus === 'confirmed'
          ? 'Booking accepted successfully!'
          : 'Booking rejected successfully!',
      );

      await fetchBookings();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : `Failed to ${action} booking.`,
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Booking filters
  const filteredBookings = useMemo(() => {
    if (filter === 'all') return bookings;

    if (filter === 'completed') {
      return bookings.filter(item => item.eventStatus === 'completed');
    }

    return bookings.filter(item => item.bookingStatus === filter);
  }, [bookings, filter]);

  // Dashboard statistics
  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    item => item.bookingStatus === 'pending',
  ).length;

  const confirmedBookings = bookings.filter(
    item => item.bookingStatus === 'confirmed',
  ).length;

  const completedBookings = bookings.filter(
    item => item.eventStatus === 'completed',
  ).length;

  const rejectedBookings = bookings.filter(
    item => item.bookingStatus === 'rejected',
  ).length;

  const statistics = [
    {
      title: 'Total Bookings',
      value: totalBookings,
      icon: '📅',
      color: 'bg-orange-50',
    },
    {
      title: 'Pending Requests',
      value: pendingBookings,
      icon: '⏳',
      color: 'bg-amber-50',
    },
    {
      title: 'Confirmed Bookings',
      value: confirmedBookings,
      icon: '✅',
      color: 'bg-green-50',
    },
    {
      title: 'Completed Events',
      value: completedBookings,
      icon: '🎉',
      color: 'bg-blue-50',
    },
  ];

  if (isPending || !session) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-[#F28C28]" />
          <p className="mt-4 text-sm text-gray-500">Loading bookings...</p>
        </div>
      </main>
    );
  }

  const currentRole = (
    session.user as typeof session.user & {
      role?: string;
    }
  ).role;

  if (currentRole !== 'manager' && currentRole !== 'admin') {
    return (
      <main className="flex min-h-[60vh] items-center justify-center px-4">
        <p className="text-sm text-gray-500">
          Redirecting to your dashboard...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#FFF9F3] px-3 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-7xl min-w-0">
        {/* Breadcrumb */}
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-gray-500">
          <Link
            href="/dashboard/manager"
            className="transition hover:text-[#F28C28]"
          >
            Manager Dashboard
          </Link>

          <span>/</span>

          <span className="font-medium text-[#252525]">Booking Management</span>
        </div>

        {/* Header */}
        <section className="mb-6 flex flex-col justify-between gap-4 sm:mb-8 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#F28C28]">
              Manager Workspace
            </p>

            <h1 className="break-words text-2xl font-bold text-[#252525] sm:text-3xl lg:text-4xl">
              Booking Management
            </h1>

            <p className="mt-2 text-sm leading-6 text-gray-600 sm:text-base">
              Review customer booking requests and manage your catering events.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3">
            <button
              type="button"
              onClick={() => void fetchBookings()}
              disabled={loading}
              className="rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-[#F28C28] hover:text-[#F28C28] disabled:cursor-not-allowed disabled:opacity-50 sm:px-5"
            >
              {loading ? 'Refreshing...' : '↻ Refresh'}
            </button>

            <Link
              href="/dashboard/manager"
              className="rounded-xl bg-[#F28C28] px-3 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-[#DB7414] sm:px-5"
            >
              Back to Dashboard
            </Link>
          </div>
        </section>

        {/* Sidebar Navigation */}
        <nav className="mb-6 grid grid-cols-2 gap-2 rounded-2xl border border-[#F1E8DF] bg-white p-3 sm:mb-8 sm:flex sm:flex-wrap">
          {[
            { label: 'Overview', href: '/dashboard/manager' },
            { label: 'Packages', href: '/dashboard/manager/packages' },
            { label: 'Bookings', href: '/dashboard/manager/bookings' },
            { label: 'Events', href: '/dashboard/manager/events' },
            { label: 'Payments', href: '/dashboard/manager/payments' },
            { label: 'My Profile', href: '/dashboard/manager/profile' },
          ].map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3 py-3 text-center text-xs font-semibold transition sm:px-4 sm:py-2.5 sm:text-sm ${
                item.label === 'Bookings'
                  ? 'bg-[#F28C28] text-white'
                  : 'text-gray-600 hover:bg-[#FFF4E8] hover:text-[#DB7414]'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Statistics */}
        <section className="mb-6 grid grid-cols-2 gap-3 sm:mb-8 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {statistics.map(stat => (
            <div
              key={stat.title}
              className="min-w-0 rounded-2xl border border-[#F1E8DF] bg-white p-3 shadow-sm sm:p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 text-xs font-medium leading-5 text-gray-500 sm:text-sm">
                  {stat.title}
                </p>

                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-base sm:h-11 sm:w-11 sm:text-xl ${stat.color}`}
                >
                  {stat.icon}
                </span>
              </div>

              <p className="mt-3 text-2xl font-bold text-[#252525] sm:mt-4 sm:text-3xl">
                {loading ? '—' : stat.value}
              </p>
            </div>
          ))}
        </section>

        {/* Booking Requests */}
        <section className="min-w-0 overflow-hidden rounded-2xl border border-[#F1E8DF] bg-white shadow-sm">
          {/* Section Header */}
          <div className="border-b border-gray-100 p-4 sm:p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-lg font-bold text-[#252525] sm:text-xl">
                  Customer Booking Requests
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {totalBookings} booking
                  {totalBookings !== 1 ? 's' : ''} found
                  {rejectedBookings > 0
                    ? ` · ${rejectedBookings} rejected`
                    : ''}
                </p>
              </div>

              {/* Filters */}
              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                {(
                  [
                    ['all', 'All Bookings'],
                    ['pending', 'Pending'],
                    ['confirmed', 'Confirmed'],
                    ['completed', 'Completed'],
                    ['rejected', 'Rejected'],
                  ] as [FilterType, string][]
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setFilter(value)}
                    className={`rounded-lg px-3 py-2.5 text-xs font-semibold transition sm:text-sm ${
                      filter === value
                        ? 'bg-[#F28C28] text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-[#FFF4E8] hover:text-[#DB7414]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="space-y-4 p-4 sm:p-6">
              {[1, 2].map(item => (
                <div
                  key={item}
                  className="animate-pulse rounded-xl border border-gray-100 p-5"
                >
                  <div className="h-5 w-1/3 rounded bg-gray-200" />
                  <div className="mt-4 h-4 w-2/3 rounded bg-gray-100" />
                  <div className="mt-3 h-4 w-1/2 rounded bg-gray-100" />
                </div>
              ))}
            </div>
          ) : filteredBookings.length === 0 ? (
            /* Empty State */
            <div className="px-4 py-12 text-center sm:px-6 sm:py-16">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF4E8] text-3xl">
                📅
              </div>

              <h3 className="mt-5 text-lg font-bold text-[#252525] sm:text-xl">
                {bookings.length === 0
                  ? 'No Booking Requests Yet'
                  : 'No Bookings Found'}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                {bookings.length === 0
                  ? 'Customer booking requests for your catering packages will appear here.'
                  : 'There are no bookings in this category. Try another filter.'}
              </p>

              {bookings.length === 0 && (
                <Link
                  href="/dashboard/manager/packages"
                  className="mt-6 inline-flex rounded-xl bg-[#F28C28] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#DB7414]"
                >
                  Manage Your Packages
                </Link>
              )}
            </div>
          ) : (
            /* Booking Cards */
            <div className="space-y-4 p-3 sm:space-y-5 sm:p-6">
              {filteredBookings.map(booking => (
                <article
                  key={booking._id}
                  className="min-w-0 rounded-2xl border border-gray-200 p-4 transition hover:border-orange-200 hover:shadow-sm sm:p-6"
                >
                  {/* Booking Title */}
                  <div className="flex min-w-0 flex-col justify-between gap-4 border-b border-gray-100 pb-5 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <p className="break-all text-xs font-medium text-gray-400">
                        Booking ID: {booking._id}
                      </p>

                      <h3 className="mt-2 break-words text-lg font-bold text-[#252525] sm:text-xl">
                        {booking.packageName || 'Catering Package'}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        Requested on {formatDate(booking.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(booking.bookingStatus)}`}
                      >
                        Booking: {readableStatus(booking.bookingStatus)}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(booking.eventStatus)}`}
                      >
                        Event: {readableStatus(booking.eventStatus)}
                      </span>
                    </div>
                  </div>

                  {/* Customer and Event Details */}
                  <div className="grid grid-cols-1 gap-4 border-b border-gray-100 py-5 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Customer Name
                      </p>

                      <p className="mt-2 break-words font-semibold text-[#252525]">
                        {booking.customerName || 'Not provided'}
                      </p>
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Customer Email
                      </p>

                      <p className="mt-2 break-all text-sm font-medium text-gray-700">
                        {booking.customerEmail || 'Not provided'}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Event Date
                      </p>

                      <p className="mt-2 font-semibold text-[#252525]">
                        {formatDate(booking.eventDate)}
                      </p>
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Event Location
                      </p>

                      <p className="mt-2 break-words font-semibold text-[#252525]">
                        {booking.eventLocation || 'Not provided'}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Number of Guests
                      </p>

                      <p className="mt-2 font-semibold text-[#252525]">
                        {booking.guestCount}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Price Per Person
                      </p>

                      <p className="mt-2 font-semibold text-[#252525]">
                        {formatAmount(booking.pricePerPerson)}
                      </p>
                    </div>
                  </div>

                  {/* Amount and Payment */}
                  <div className="grid grid-cols-1 gap-4 py-5 sm:grid-cols-2 sm:items-center">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Total Booking Amount
                      </p>

                      <p className="mt-1 text-2xl font-bold text-[#F28C28]">
                        {formatAmount(booking.totalAmount)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Payment Status
                      </p>

                      <span
                        className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(booking.paymentStatus)}`}
                      >
                        {readableStatus(booking.paymentStatus)}
                      </span>
                    </div>
                  </div>

                  {/* Special Instructions */}
                  {booking.specialInstructions?.trim() && (
                    <div className="mb-5 rounded-xl bg-[#FFF9F3] p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Special Instructions
                      </p>

                      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">
                        {booking.specialInstructions}
                      </p>
                    </div>
                  )}

                  {/* Booking Actions */}
                  {booking.bookingStatus === 'pending' ? (
                    <div className="flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          void handleBookingAction(booking, 'rejected')
                        }
                        disabled={processingId === booking._id}
                        className="w-full rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                      >
                        {processingId === booking._id
                          ? 'Processing...'
                          : 'Reject Booking'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          void handleBookingAction(booking, 'confirmed')
                        }
                        disabled={processingId === booking._id}
                        className="w-full rounded-xl bg-[#F28C28] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#DB7414] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                      >
                        {processingId === booking._id
                          ? 'Processing...'
                          : '✓ Accept Booking'}
                      </button>
                    </div>
                  ) : (
                    <div className="border-t border-gray-100 pt-5">
                      <p className="text-sm leading-6 text-gray-500">
                        {booking.bookingStatus === 'confirmed'
                          ? 'This booking has been confirmed.'
                          : 'This booking request has been rejected.'}
                      </p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
