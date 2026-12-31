'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner';

interface Booking {
  _id: string;
  packageName?: string;
  customerName?: string;
  customerEmail?: string;
  eventDate?: string;
  eventLocation?: string;
  guestCount?: number;
  totalAmount?: number;
  bookingStatus: string;
  eventStatus: string;
  paymentStatus?: string;
  specialInstructions?: string;
}

type FilterType =
  | 'all'
  | 'not_started'
  | 'preparation'
  | 'in_progress'
  | 'completed';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const eventSteps = [
  { value: 'preparation', label: 'Preparation' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

const formatDate = (date?: string) => {
  if (!date) return 'Not specified';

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

const formatAmount = (amount?: number) =>
  `৳${Number(amount || 0).toLocaleString('en-BD')}`;

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    not_started: 'Not Started',
    preparation: 'Preparation',
    in_progress: 'In Progress',
    completed: 'Completed',
  };

  return labels[status] || status;
};

const getStatusStyle = (status: string) => {
  switch (status) {
    case 'completed':
      return 'bg-green-100 text-green-700';

    case 'in_progress':
    case 'preparation':
      return 'bg-amber-100 text-amber-700';

    default:
      return 'bg-gray-100 text-gray-600';
  }
};

export default function ManagerEventsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>('all');

  const getToken = async () => {
    const result = await authClient.token();

    if (result.error || !result.data?.token) {
      throw new Error('Session expired. Please login again.');
    }

    return result.data.token;
  };

  // Fetch events
  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const token = await getToken();

      const response = await fetch(`${API_URL}/api/bookings`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load events.');
      }

      setBookings(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load events.';

      setError(message);
      toast.error(message);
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

    const role = (
      session.user as typeof session.user & {
        role?: string;
      }
    ).role;

    if (role !== 'manager' && role !== 'admin') {
      router.replace('/dashboard/customer');
    }
  }, [isPending, session, router]);

  // Load events after authentication
  useEffect(() => {
    if (isPending || !session) return;

    const role = (
      session.user as typeof session.user & {
        role?: string;
      }
    ).role;

    if (role !== 'manager' && role !== 'admin') return;

    const timer = window.setTimeout(() => {
      void fetchEvents();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPending, session, fetchEvents]);

  // Only confirmed bookings are events
  const confirmedBookings = useMemo(
    () => bookings.filter(booking => booking.bookingStatus === 'confirmed'),
    [bookings],
  );

  // Event filtering
  const filteredEvents = useMemo(() => {
    if (filter === 'all') return confirmedBookings;

    return confirmedBookings.filter(booking => booking.eventStatus === filter);
  }, [confirmedBookings, filter]);

  // Event statistics
  const statistics = [
    {
      label: 'Confirmed Events',
      value: confirmedBookings.length,
      icon: '📅',
      color: 'bg-orange-50',
    },
    {
      label: 'Not Started',
      value: confirmedBookings.filter(
        booking => booking.eventStatus === 'not_started',
      ).length,
      icon: '⏳',
      color: 'bg-amber-50',
    },
    {
      label: 'In Progress',
      value: confirmedBookings.filter(
        booking => booking.eventStatus === 'in_progress',
      ).length,
      icon: '🔄',
      color: 'bg-blue-50',
    },
    {
      label: 'Completed Events',
      value: confirmedBookings.filter(
        booking => booking.eventStatus === 'completed',
      ).length,
      icon: '🎉',
      color: 'bg-green-50',
    },
  ];

  // Update event progress
  const updateEventStatus = async (booking: Booking, nextStatus: string) => {
    const labels: Record<string, string> = {
      preparation: 'Preparation',
      in_progress: 'In Progress',
      completed: 'Completed',
    };

    if (!labels[nextStatus]) {
      toast.error('Invalid event status.');
      return;
    }

    setUpdatingId(booking._id);

    try {
      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/bookings/${booking._id}/event-status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            eventStatus: nextStatus,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to update event status.');
      }

      toast.success(`Event status updated to ${labels[nextStatus]}!`);

      await fetchEvents();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to update event status.',
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const getNextStep = (status: string) => {
    const index = eventSteps.findIndex(step => step.value === status);

    return eventSteps[index + 1];
  };

  if (isPending || !session) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-[#F28C28]" />
          <p className="mt-4 text-sm text-gray-500">Loading events...</p>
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

          <span className="font-medium text-[#252525]">Event Management</span>
        </div>

        {/* Header */}
        <section className="mb-6 flex flex-col justify-between gap-4 sm:mb-8 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#F28C28]">
              Manager Workspace
            </p>

            <h1 className="break-words text-2xl font-bold text-[#252525] sm:text-3xl lg:text-4xl">
              Event Management
            </h1>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              Track and manage your confirmed catering events.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <button
              type="button"
              onClick={() => void fetchEvents()}
              disabled={loading}
              className="rounded-xl border border-[#EAEAEA] bg-white px-3 py-3 text-sm font-semibold text-[#252525] transition hover:border-[#F28C28] hover:text-[#F28C28] disabled:opacity-50 sm:px-5"
            >
              {loading ? 'Refreshing...' : '↻ Refresh'}
            </button>

            <Link
              href="/dashboard/manager"
              className="rounded-xl bg-[#252525] px-3 py-3 text-center text-sm font-semibold text-white transition hover:bg-black sm:px-5"
            >
              Back to Dashboard
            </Link>
          </div>
        </section>

        {/* Dashboard Navigation */}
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
                item.label === 'Events'
                  ? 'bg-[#F28C28] text-white'
                  : 'text-gray-600 hover:bg-[#FFF4E8] hover:text-[#DB7414]'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Statistics */}
        <section className="mb-6 grid grid-cols-2 gap-3 sm:mb-8 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {statistics.map(item => (
            <div
              key={item.label}
              className="min-w-0 rounded-2xl border border-[#F1E8DF] bg-white p-3 shadow-sm sm:p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 text-xs font-medium leading-5 text-gray-500 sm:text-sm">
                  {item.label}
                </p>

                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-base sm:h-11 sm:w-11 sm:text-xl ${item.color}`}
                >
                  {item.icon}
                </span>
              </div>

              <p className="mt-3 text-2xl font-bold text-[#252525] sm:mt-4 sm:text-3xl">
                {loading ? '—' : item.value}
              </p>
            </div>
          ))}
        </section>

        {/* Events Section */}
        <section className="min-w-0 rounded-2xl border border-[#F1E8DF] bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-[#252525] sm:text-xl">
              Catering Events
            </h2>

            <p className="mt-1 text-sm leading-6 text-gray-500">
              Manage the progress of your confirmed bookings.
            </p>
          </div>

          {/* Filters */}
          <div className="mb-6 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            {[
              { value: 'all', label: 'All Events' },
              { value: 'not_started', label: 'Not Started' },
              { value: 'preparation', label: 'Preparation' },
              { value: 'in_progress', label: 'In Progress' },
              { value: 'completed', label: 'Completed' },
            ].map(item => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value as FilterType)}
                className={`rounded-lg px-3 py-3 text-xs font-semibold transition sm:px-4 sm:py-2 sm:text-sm ${
                  filter === item.value
                    ? 'bg-[#F28C28] text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Loading */}
          {loading ? (
            <div className="space-y-4 py-4">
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
          ) : error ? (
            <div className="rounded-xl bg-red-50 px-5 py-12 text-center">
              <p className="break-words text-sm text-red-600">{error}</p>

              <button
                type="button"
                onClick={() => void fetchEvents()}
                className="mt-5 rounded-lg bg-[#F28C28] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#DB7414]"
              >
                Try Again
              </button>
            </div>
          ) : filteredEvents.length === 0 ? (
            /* Empty State */
            <div className="rounded-xl bg-gray-50 px-4 py-12 text-center sm:px-5 sm:py-16">
              <div className="mb-3 text-4xl">📅</div>

              <h3 className="text-lg font-semibold text-[#252525]">
                No Events Found
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                {confirmedBookings.length === 0
                  ? 'Confirmed customer bookings will appear here.'
                  : 'No events match this filter. Please try another status.'}
              </p>

              {confirmedBookings.length === 0 && (
                <Link
                  href="/dashboard/manager/bookings"
                  className="mt-5 inline-flex rounded-lg bg-[#F28C28] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#DB7414]"
                >
                  View Booking Requests
                </Link>
              )}
            </div>
          ) : (
            /* Event Cards */
            <div className="space-y-4 sm:space-y-5">
              {filteredEvents.map(booking => {
                const nextStep = getNextStep(booking.eventStatus);

                return (
                  <article
                    key={booking._id}
                    className="min-w-0 rounded-xl border border-[#EAEAEA] p-4 transition hover:border-orange-200 sm:p-6"
                  >
                    {/* Event Header */}
                    <div className="flex min-w-0 flex-col justify-between gap-4 border-b border-gray-100 pb-5 sm:flex-row sm:items-start">
                      <div className="min-w-0">
                        <p className="break-all text-xs font-semibold uppercase tracking-wider text-gray-400">
                          Booking ID: {booking._id}
                        </p>

                        <h3 className="mt-2 break-words text-lg font-bold text-[#252525] sm:text-xl">
                          {booking.packageName || 'Catering Package'}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          Customer: {booking.customerName || 'Customer'}
                        </p>
                      </div>

                      <span
                        className={`w-fit shrink-0 rounded-full px-3 py-2 text-xs font-semibold ${getStatusStyle(booking.eventStatus)}`}
                      >
                        {getStatusLabel(booking.eventStatus)}
                      </span>
                    </div>

                    {/* Event Details */}
                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
                      <div>
                        <p className="text-xs text-gray-500">Event Date</p>

                        <p className="mt-1 font-semibold text-[#252525]">
                          {formatDate(booking.eventDate)}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs text-gray-500">Event Location</p>

                        <p className="mt-1 break-words font-semibold text-[#252525]">
                          {booking.eventLocation || 'Not specified'}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">
                          Number of Guests
                        </p>

                        <p className="mt-1 font-semibold text-[#252525]">
                          {booking.guestCount ?? 0}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs text-gray-500">Customer Email</p>

                        <p className="mt-1 break-all font-semibold text-[#252525]">
                          {booking.customerEmail || 'Not available'}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">Total Amount</p>

                        <p className="mt-1 font-semibold text-[#252525]">
                          {formatAmount(booking.totalAmount)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">Payment Status</p>

                        <span
                          className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(booking.paymentStatus || 'unpaid')}`}
                        >
                          {getStatusLabel(booking.paymentStatus || 'unpaid')}
                        </span>
                      </div>
                    </div>

                    {/* Special Instructions */}
                    {booking.specialInstructions?.trim() && (
                      <div className="mt-5 rounded-lg bg-gray-50 p-4">
                        <p className="text-xs font-semibold text-gray-500">
                          Special Instructions
                        </p>

                        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">
                          {booking.specialInstructions}
                        </p>
                      </div>
                    )}

                    {/* Event Progress */}
                    <div className="mt-6 border-t border-gray-100 pt-5">
                      <p className="mb-4 text-sm font-semibold text-[#252525]">
                        Event Progress
                      </p>

                      {/* Progress Steps */}
                      <div className="mb-5 grid grid-cols-3 gap-2">
                        {eventSteps.map((step, index) => {
                          const currentIndex = eventSteps.findIndex(
                            item => item.value === booking.eventStatus,
                          );

                          const stepIndex = index;
                          const isCompleted = currentIndex >= stepIndex;

                          return (
                            <div
                              key={step.value}
                              className={`rounded-lg px-2 py-3 text-center text-xs font-semibold sm:px-3 sm:text-sm ${
                                isCompleted
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-gray-100 text-gray-500'
                              }`}
                            >
                              <span className="block">
                                {isCompleted ? '✓' : index + 1}
                              </span>

                              <span className="mt-1 block">{step.label}</span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Progress Action */}
                      {nextStep ? (
                        <button
                          type="button"
                          onClick={() =>
                            void updateEventStatus(booking, nextStep.value)
                          }
                          disabled={updatingId === booking._id}
                          className="w-full rounded-lg bg-[#F28C28] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#DB7414] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                        >
                          {updatingId === booking._id
                            ? 'Updating...'
                            : `Move to ${nextStep.label} →`}
                        </button>
                      ) : (
                        <p className="text-sm font-semibold text-green-700">
                          ✓ Event Completed
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
