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

interface Manager {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  image?: string;
}

type BookingFilter = 'all' | 'pending' | 'confirmed' | 'completed' | 'rejected';

type PaymentFilter =
  | 'all'
  | 'unpaid'
  | 'pending'
  | 'paid'
  | 'failed'
  | 'refunded';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const formatDate = (date: string | Date) => {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return 'Date unavailable';

  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const formatAmount = (amount: number) =>
  `৳${Number(amount || 0).toLocaleString('en-BD')}`;

const readableStatus = (status?: string) =>
  (status || 'unknown')
    .replaceAll('_', ' ')
    .replace(/\b\w/g, char => char.toUpperCase());

const statusStyle = (status?: string) => {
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
    case 'refunded':
      return 'bg-red-100 text-red-700';

    default:
      return 'bg-gray-100 text-gray-700';
  }
};

const getManagerId = (manager: Manager) => manager.id || manager._id || '';

export default function AdminBookingsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [managers, setManagers] = useState<Manager[]>([]);

  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const [bookingFilter, setBookingFilter] = useState<BookingFilter>('all');

  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>('all');

  const [managerFilter, setManagerFilter] = useState('all');
  const [eventDateFilter, setEventDateFilter] = useState('');
  const [search, setSearch] = useState('');

  const getToken = async () => {
    const { data, error } = await authClient.token();

    if (error || !data?.token) {
      throw new Error('Session expired. Please login again.');
    }

    return data.token;
  };

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);

      const token = await getToken();

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [bookingResponse, managerResponse] = await Promise.all([
        fetch(`${API_URL}/api/bookings`, {
          headers,
          cache: 'no-store',
        }),

        fetch(`${API_URL}/api/admin/users?role=manager&limit=50`, {
          headers,
          cache: 'no-store',
        }),
      ]);

      const [bookingResult, managerResult] = await Promise.all([
        bookingResponse.json(),
        managerResponse.json(),
      ]);

      if (!bookingResponse.ok || !bookingResult.success) {
        throw new Error(bookingResult.message || 'Failed to load bookings.');
      }

      if (!managerResponse.ok || !managerResult.success) {
        throw new Error(managerResult.message || 'Failed to load managers.');
      }

      setBookings(Array.isArray(bookingResult.data) ? bookingResult.data : []);

      setManagers(Array.isArray(managerResult.data) ? managerResult.data : []);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to load booking information.',
      );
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

    const role = (
      session.user as typeof session.user & {
        role?: string;
      }
    ).role;

    if (role !== 'admin') {
      router.replace(
        role === 'manager' ? '/dashboard/manager' : '/dashboard/customer',
      );
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || !session) return;

    const role = (
      session.user as typeof session.user & {
        role?: string;
      }
    ).role;

    if (role !== 'admin') return;

    const timer = window.setTimeout(() => {
      void fetchBookings();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPending, session, fetchBookings]);

  console.log(
    'BOOKING MANAGER IDs:',
    bookings.map(b => b.managerId),
  );

  console.log('MANAGER USER IDS:', JSON.stringify(managers, null, 2));

  const managerMap = useMemo(() => {
    const map = new Map<string, Manager>();

    managers.forEach(manager => {
      const id = getManagerId(manager);

      if (id) {
        map.set(id, manager);
      }
    });

    return map;
  }, [managers]);

  const handleBookingAction = async (
    booking: Booking,
    bookingStatus: 'confirmed' | 'rejected',
  ) => {
    const action = bookingStatus === 'confirmed' ? 'accept' : 'reject';

    if (
      !window.confirm(
        `Are you sure you want to ${action} the booking from ${booking.customerName}?`,
      )
    ) {
      return;
    }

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
          ? 'Booking confirmed successfully!'
          : 'Booking rejected successfully!',
      );

      await fetchBookings();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Booking action failed.',
      );
    } finally {
      setProcessingId(null);
    }
  };

  const filteredBookings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return bookings.filter(booking => {
      const manager = managerMap.get(booking.managerId);

      const managerName = manager?.name || '';
      const managerEmail = manager?.email || '';

      const matchesSearch =
        !query ||
        booking.customerName?.toLowerCase().includes(query) ||
        booking.customerEmail?.toLowerCase().includes(query) ||
        booking.packageName?.toLowerCase().includes(query) ||
        booking.eventLocation?.toLowerCase().includes(query) ||
        booking._id?.toLowerCase().includes(query) ||
        managerName.toLowerCase().includes(query) ||
        managerEmail.toLowerCase().includes(query);

      const matchesBooking =
        bookingFilter === 'all' ||
        (bookingFilter === 'completed'
          ? booking.eventStatus === 'completed'
          : booking.bookingStatus === bookingFilter);

      const matchesPayment =
        paymentFilter === 'all' || booking.paymentStatus === paymentFilter;

      const matchesManager =
        managerFilter === 'all' || booking.managerId === managerFilter;

      const bookingDate = new Date(booking.eventDate);

      const localBookingDate = [
        bookingDate.getFullYear(),
        String(bookingDate.getMonth() + 1).padStart(2, '0'),
        String(bookingDate.getDate()).padStart(2, '0'),
      ].join('-');

      const matchesDate =
        !eventDateFilter || localBookingDate === eventDateFilter;

      return (
        matchesSearch &&
        matchesBooking &&
        matchesPayment &&
        matchesManager &&
        matchesDate
      );
    });
  }, [
    bookings,
    search,
    bookingFilter,
    paymentFilter,
    managerFilter,
    eventDateFilter,
    managerMap,
  ]);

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

  const paidRevenue = bookings
    .filter(item => item.paymentStatus === 'paid')
    .reduce((sum, item) => sum + Number(item.totalAmount || 0), 0);

  const awaitingPayment = bookings.filter(
    item => item.eventStatus === 'completed' && item.paymentStatus !== 'paid',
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
    {
      title: 'Rejected Bookings',
      value: rejectedBookings,
      icon: '✕',
      color: 'bg-red-50',
    },
    {
      title: 'Paid Revenue',
      value: formatAmount(paidRevenue),
      icon: '💰',
      color: 'bg-green-50',
    },
    {
      title: 'Awaiting Payment',
      value: awaitingPayment,
      icon: '💳',
      color: 'bg-amber-50',
    },
  ];

  if (isPending || !session) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-[#F28C28]" />
      </main>
    );
  }

  const currentRole = (session.user as typeof session.user & { role?: string })
    .role;

  if (currentRole !== 'admin') {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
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
          <Link href="/dashboard/admin" className="hover:text-[#F28C28]">
            Admin Dashboard
          </Link>
          <span>/</span>
          <span className="font-medium text-[#252525]">Booking Management</span>
        </div>

        {/* Header */}
        <section className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#F28C28]">
              Administrator Workspace
            </p>

            <h1 className="text-2xl font-bold text-[#252525] sm:text-3xl lg:text-4xl">
              Booking Management
            </h1>

            <p className="mt-2 text-sm leading-6 text-gray-600 sm:text-base">
              Monitor and manage customer bookings across all catering managers.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex">
            <button
              type="button"
              onClick={() => void fetchBookings()}
              disabled={loading}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:border-[#F28C28] hover:text-[#F28C28] disabled:opacity-50"
            >
              {loading ? 'Refreshing...' : '↻ Refresh'}
            </button>

            <Link
              href="/dashboard/admin"
              className="rounded-xl bg-[#F28C28] px-4 py-3 text-center text-sm font-semibold text-white hover:bg-[#DB7414]"
            >
              Back to Dashboard
            </Link>
          </div>
        </section>

        {/* Admin Navigation */}
        <nav className="mb-6 grid grid-cols-2 gap-2 rounded-2xl border border-[#F1E8DF] bg-white p-3 sm:flex sm:flex-wrap">
          {[
            { label: 'Overview', href: '/dashboard/admin' },
            { label: 'Users', href: '/dashboard/admin#user-management' },
            { label: 'Categories', href: '/dashboard/admin/categories' },
            { label: 'Packages', href: '/dashboard/admin/packages' },
            { label: 'Bookings', href: '/dashboard/admin/bookings' },
          ].map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3 py-3 text-center text-xs font-semibold sm:px-4 sm:py-2.5 sm:text-sm ${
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
        <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {statistics.map(stat => (
            <div
              key={stat.title}
              className="min-w-0 rounded-2xl border border-[#F1E8DF] bg-white p-3 shadow-sm sm:p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-medium leading-5 text-gray-500 sm:text-sm">
                  {stat.title}
                </p>

                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 ${stat.color}`}
                >
                  {stat.icon}
                </span>
              </div>

              <p className="mt-3 break-words text-xl font-bold text-[#252525] sm:mt-4 sm:text-2xl">
                {loading ? '—' : stat.value}
              </p>
            </div>
          ))}
        </section>

        {/* Booking Management */}
        <section className="overflow-hidden rounded-2xl border border-[#F1E8DF] bg-white shadow-sm">
          {/* Filters */}
          <div className="border-b border-gray-100 p-4 sm:p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-lg font-bold text-[#252525] sm:text-xl">
                  All Customer Bookings
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Showing {filteredBookings.length} of {totalBookings} bookings
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setBookingFilter('all');
                  setPaymentFilter('all');
                  setManagerFilter('all');
                  setEventDateFilter('');
                }}
                className="text-sm font-semibold text-orange-600 hover:underline"
              >
                Clear Filters
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <input
                type="search"
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search customer, manager, package or ID..."
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-400 lg:col-span-2"
              />

              <select
                value={managerFilter}
                onChange={event => setManagerFilter(event.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-400"
              >
                <option value="all">All Managers</option>

                {managers.map(manager => {
                  const managerId = getManagerId(manager);

                  if (!managerId) return null;

                  return (
                    <option key={managerId} value={managerId}>
                      {manager.name}
                    </option>
                  );
                })}
              </select>

              <input
                type="date"
                value={eventDateFilter}
                onChange={event => setEventDateFilter(event.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-400"
                aria-label="Filter by event date"
              />

              <select
                value={bookingFilter}
                onChange={event =>
                  setBookingFilter(event.target.value as BookingFilter)
                }
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-400"
              >
                <option value="all">All Booking Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed Events</option>
                <option value="rejected">Rejected</option>
              </select>

              <select
                value={paymentFilter}
                onChange={event =>
                  setPaymentFilter(event.target.value as PaymentFilter)
                }
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-400"
              >
                <option value="all">All Payment Statuses</option>
                <option value="unpaid">Unpaid</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="space-y-4 p-5">
              {[1, 2, 3].map(item => (
                <div
                  key={item}
                  className="h-32 animate-pulse rounded-xl bg-gray-100"
                />
              ))}
            </div>
          ) : filteredBookings.length === 0 ? (
            /* Empty State */
            <div className="px-4 py-14 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF4E8] text-3xl">
                📅
              </div>

              <h3 className="mt-5 text-lg font-bold text-[#252525]">
                {bookings.length === 0
                  ? 'No Bookings Found Yet'
                  : 'No Matching Bookings'}
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                {bookings.length === 0
                  ? 'Customer booking requests will appear here.'
                  : 'Try changing your search or filters.'}
              </p>
            </div>
          ) : (
            /* Booking Cards */
            <div className="space-y-4 p-3 sm:p-6">
              {filteredBookings.map(booking => {
                const manager = managerMap.get(booking.managerId);

                return (
                  <article
                    key={booking._id}
                    className="min-w-0 rounded-2xl border border-gray-200 p-4 transition hover:border-orange-200 hover:shadow-sm sm:p-6"
                  >
                    {/* Booking Header */}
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

                    {/* Customer, Manager and Event Details */}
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

                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                          Manager Name
                        </p>

                        <p className="mt-2 break-words font-semibold text-[#252525]">
                          {manager?.name || 'Manager not found'}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                          Manager Email
                        </p>

                        <p className="mt-2 break-all text-sm font-medium text-gray-700">
                          {manager?.email || 'Not available'}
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

                    {/* Payment Details */}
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
                          className="w-full rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50 sm:w-auto"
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
                          className="w-full rounded-xl bg-[#F28C28] px-5 py-3 text-sm font-semibold text-white hover:bg-[#DB7414] disabled:opacity-50 sm:w-auto"
                        >
                          {processingId === booking._id
                            ? 'Processing...'
                            : '✓ Confirm Booking'}
                        </button>
                      </div>
                    ) : (
                      <div className="border-t border-gray-100 pt-5">
                        <p className="text-sm leading-6 text-gray-500">
                          {booking.bookingStatus === 'confirmed'
                            ? 'This booking has been confirmed.'
                            : booking.bookingStatus === 'rejected'
                              ? 'This booking request has been rejected.'
                              : 'This booking is completed or no longer awaiting approval.'}
                        </p>
                      </div>
                    )}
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
