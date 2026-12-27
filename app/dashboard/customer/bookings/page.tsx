'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';

interface Booking {
  _id: string;
  packageId: string;
  packageName: string;
  packageImage?: string;
  pricePerPerson: number;
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  specialInstructions?: string;
  totalAmount: number;
  bookingStatus: 'pending' | 'confirmed' | 'rejected' | 'cancelled';
  eventStatus: string;
  paymentStatus: string;
  createdAt: string;
}

const filters = [
  'All Bookings',
  'Pending',
  'Confirmed',
  'Completed',
  'Rejected',
  'Cancelled',
];

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function CustomerBookingsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeFilter, setActiveFilter] = useState('All Bookings');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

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
      toast.error(message);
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

  const handleCancelBooking = async (bookingId: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this pending booking?',
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error('Session expired. Please login again.');
      }

      const response = await fetch(
        `${API_URL}/api/bookings/${bookingId}/cancel`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to cancel booking.');
      }

      toast.success('Booking cancelled successfully!');
      await getBookings();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : 'Something went wrong while cancelling booking.',
      );
    } finally {
      setCancellingId(null);
    }
  };

  const filteredBookings = bookings.filter(booking => {
    if (activeFilter === 'All Bookings') return true;

    if (activeFilter === 'Completed') {
      return booking.eventStatus === 'completed';
    }

    return booking.bookingStatus === activeFilter.toLowerCase();
  });

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'confirmed':
      case 'paid':
        return 'bg-green-100 text-green-700';

      case 'rejected':
      case 'failed':
        return 'bg-red-100 text-red-700';

      case 'cancelled':
        return 'bg-gray-100 text-gray-700';

      case 'completed':
        return 'bg-blue-100 text-blue-700';

      case 'preparation':
        return 'bg-amber-100 text-amber-700';

      case 'in_progress':
        return 'bg-purple-100 text-purple-700';

      default:
        return 'bg-yellow-100 text-yellow-700';
    }
  };

  const formatStatus = (status: string) => {
    return status
      .replaceAll('_', ' ')
      .replace(/\b\w/g, letter => letter.toUpperCase());
  };

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable';
    }

    return parsedDate.toLocaleDateString('en-BD', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatAmount = (amount: number) => {
    return `৳${Number(amount || 0).toLocaleString('en-BD')}`;
  };

  if (isPending || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF9F3]">
        <p className="text-sm font-medium text-[#737373]">Loading...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#FFF9F3]">
      <div className="container-shell py-6 sm:py-8 md:py-10">
        <div className="grid min-w-0 gap-5 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-6">
          <aside className="h-fit min-w-0 rounded-2xl border border-[#EAEAEA] bg-white p-4 sm:p-5">
            <h2 className="mb-5 text-lg font-bold text-[#252525]">
              Customer Dashboard
            </h2>

            <nav className="grid grid-cols-2 gap-2 lg:grid-cols-1">
              <Link
                href="/dashboard/customer"
                className="rounded-lg px-3 py-3 text-xs font-medium text-[#737373] transition hover:bg-[#FFF4E8] hover:text-[#F28C28] sm:px-4 sm:text-sm"
              >
                Overview
              </Link>

              <Link
                href="/dashboard/customer/bookings"
                className="rounded-lg bg-[#FFF4E8] px-3 py-3 text-xs font-semibold text-[#F28C28] sm:px-4 sm:text-sm"
              >
                My Bookings
              </Link>

              <Link
                href="/dashboard/customer/payments"
                className="rounded-lg px-3 py-3 text-xs font-medium text-[#737373] transition hover:bg-[#FFF4E8] hover:text-[#F28C28] sm:px-4 sm:text-sm"
              >
                Payment History
              </Link>

              <Link
                href="/dashboard/customer/profile"
                className="rounded-lg px-3 py-3 text-xs font-medium text-[#737373] transition hover:bg-[#FFF4E8] hover:text-[#F28C28] sm:px-4 sm:text-sm"
              >
                My Profile
              </Link>
            </nav>
          </aside>

          <section className="min-w-0">
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <p className="mb-1 text-sm font-medium text-[#F28C28]">
                  Customer Dashboard
                </p>

                <h1 className="break-words text-2xl font-bold text-[#252525] sm:text-3xl">
                  My Bookings
                </h1>

                <p className="mt-2 text-sm leading-6 text-[#737373]">
                  Track and manage all your catering bookings.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setLoading(true);
                    getBookings();
                  }}
                  disabled={loading}
                  className="flex-1 rounded-xl border border-[#EAEAEA] bg-white px-4 py-3 text-sm font-semibold text-[#252525] transition hover:bg-[#FFF4E8] disabled:opacity-50 sm:flex-none sm:px-5"
                >
                  {loading ? 'Refreshing...' : '↻ Refresh'}
                </button>

                <Link
                  href="/packages"
                  className="inline-flex flex-1 items-center justify-center rounded-xl bg-[#F28C28] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#DB7414] sm:flex-none sm:px-5"
                >
                  Explore Packages
                </Link>
              </div>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {[
                { label: 'Total Bookings', value: bookings.length },
                {
                  label: 'Pending',
                  value: bookings.filter(b => b.bookingStatus === 'pending')
                    .length,
                },
                {
                  label: 'Confirmed',
                  value: bookings.filter(b => b.bookingStatus === 'confirmed')
                    .length,
                },
                {
                  label: 'Completed',
                  value: bookings.filter(b => b.eventStatus === 'completed')
                    .length,
                },
              ].map(item => (
                <div
                  key={item.label}
                  className="min-w-0 rounded-xl border border-[#EAEAEA] bg-white p-3 sm:p-4"
                >
                  <p className="text-xs font-medium text-[#737373] sm:text-sm">
                    {item.label}
                  </p>

                  <p className="mt-2 text-xl font-bold text-[#252525] sm:text-2xl">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mb-6 overflow-x-auto rounded-xl border border-[#EAEAEA] bg-white p-2">
              <div className="flex min-w-max gap-2">
                {filters.map(filter => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveFilter(filter)}
                    className={`rounded-lg px-3 py-2.5 text-xs font-medium transition sm:px-4 sm:text-sm ${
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

            {loading && (
              <div className="space-y-4">
                {[1, 2].map(item => (
                  <div
                    key={item}
                    className="h-48 animate-pulse rounded-2xl bg-white"
                  />
                ))}
              </div>
            )}

            {!loading && error && (
              <div className="rounded-2xl border border-red-200 bg-white px-5 py-12 text-center">
                <h2 className="text-xl font-bold text-[#252525]">
                  Unable to Load Bookings
                </h2>

                <p className="mt-2 text-sm text-[#737373]">{error}</p>

                <button
                  type="button"
                  onClick={() => {
                    setLoading(true);
                    getBookings();
                  }}
                  className="mt-6 rounded-xl bg-[#F28C28] px-6 py-3 text-sm font-semibold text-white hover:bg-[#DB7414]"
                >
                  Try Again
                </button>
              </div>
            )}

            {!loading && !error && bookings.length === 0 && (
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
            )}

            {!loading &&
              !error &&
              bookings.length > 0 &&
              filteredBookings.length === 0 && (
                <div className="rounded-2xl border border-[#EAEAEA] bg-white px-5 py-16 text-center">
                  <p className="text-3xl">📋</p>

                  <h2 className="mt-4 text-xl font-bold text-[#252525]">
                    No {activeFilter} Bookings
                  </h2>

                  <p className="mt-2 text-sm text-[#737373]">
                    No bookings found with this status.
                  </p>
                </div>
              )}

            {!loading && !error && filteredBookings.length > 0 && (
              <div className="space-y-5">
                {filteredBookings.map(booking => (
                  <article
                    key={booking._id}
                    className="min-w-0 overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white"
                  >
                    <div className="grid min-w-0 gap-4 p-4 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-5 sm:p-6">
                      <div className="relative h-44 w-full overflow-hidden rounded-xl bg-[#FFF4E8] sm:h-full sm:min-h-[180px]">
                        {booking.packageImage ? (
                          <Image
                            src={booking.packageImage}
                            alt={booking.packageName}
                            fill
                            className="object-cover"
                            sizes="(max-width: 640px) 100vw, 180px"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-sm text-gray-400">
                            No Image
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="break-all text-xs font-medium text-[#F28C28]">
                              Booking ID: {booking._id}
                            </p>

                            <h2 className="mt-2 break-words text-lg font-bold text-[#252525] sm:text-xl">
                              {booking.packageName}
                            </h2>
                          </div>

                          <span
                            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(booking.bookingStatus)}`}
                          >
                            {formatStatus(booking.bookingStatus)}
                          </span>
                        </div>

                        <div className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                          <div className="min-w-0">
                            <p className="text-[#737373]">Event Date</p>
                            <p className="mt-1 break-words font-semibold text-[#252525]">
                              {formatDate(booking.eventDate)}
                            </p>
                          </div>

                          <div className="min-w-0">
                            <p className="text-[#737373]">Event Location</p>
                            <p className="mt-1 break-words font-semibold text-[#252525]">
                              {booking.eventLocation}
                            </p>
                          </div>

                          <div>
                            <p className="text-[#737373]">Number of Guests</p>
                            <p className="mt-1 font-semibold text-[#252525]">
                              {booking.guestCount}
                            </p>
                          </div>

                          <div>
                            <p className="text-[#737373]">Total Amount</p>
                            <p className="mt-1 font-bold text-[#F28C28]">
                              {formatAmount(booking.totalAmount)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#EAEAEA] pt-4">
                          <span className="break-words text-xs text-[#737373]">
                            Event:{' '}
                            <strong className="text-[#252525]">
                              {formatStatus(booking.eventStatus)}
                            </strong>
                          </span>

                          <span className="break-words text-xs text-[#737373]">
                            Payment:{' '}
                            <strong className="text-[#252525]">
                              {formatStatus(booking.paymentStatus)}
                            </strong>
                          </span>
                        </div>

                        <div className="mt-5 flex flex-wrap gap-3">
                          <Link
                            href={`/dashboard/customer/bookings/${booking._id}`}
                            className="inline-flex items-center justify-center rounded-lg bg-[#173B57] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#102D43]"
                          >
                            View Details
                          </Link>

                          {booking.bookingStatus === 'pending' && (
                            <button
                              type="button"
                              onClick={() => handleCancelBooking(booking._id)}
                              disabled={cancellingId === booking._id}
                              className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {cancellingId === booking._id
                                ? 'Cancelling...'
                                : 'Cancel Booking'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
