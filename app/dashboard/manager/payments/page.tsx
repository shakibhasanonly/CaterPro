'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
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
}

const API_URL = 'http://localhost:5000';

export default function ManagerPaymentsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchPayments = useCallback(async () => {
    setLoading(true);

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error('Please login again.');
        return;
      }

      const response = await fetch(`${API_URL}/api/bookings`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load payment records.');
      }

      setBookings(result.data || []);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to load payment records.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const completedEvents = useMemo(
    () =>
      bookings.filter(
        booking =>
          booking.bookingStatus === 'confirmed' &&
          booking.eventStatus === 'completed',
      ),
    [bookings],
  );

  const paidEvents = useMemo(
    () =>
      completedEvents.filter(
        booking => booking.paymentStatus?.toLowerCase() === 'paid',
      ),
    [completedEvents],
  );

  const awaitingPayments = useMemo(
    () =>
      completedEvents.filter(
        booking => booking.paymentStatus?.toLowerCase() !== 'paid',
      ),
    [completedEvents],
  );

  const totalRevenue = paidEvents.reduce(
    (total, booking) => total + (booking.totalAmount || 0),
    0,
  );

  const filteredPayments = useMemo(() => {
    if (filter === 'all') return completedEvents;
    if (filter === 'paid') return paidEvents;
    if (filter === 'unpaid') return awaitingPayments;

    return completedEvents.filter(
      booking => booking.paymentStatus?.toLowerCase() === filter,
    );
  }, [filter, completedEvents, paidEvents, awaitingPayments]);

  const formatDate = (date?: string) => {
    if (!date) return 'Not specified';

    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getPaymentLabel = (status?: string) => {
    const value = status?.toLowerCase() || 'unpaid';

    const labels: Record<string, string> = {
      unpaid: 'Unpaid',
      pending: 'Pending',
      paid: 'Paid',
      failed: 'Failed',
      refunded: 'Refunded',
    };

    return labels[value] || value;
  };

  const getPaymentStyle = (status?: string) => {
    const value = status?.toLowerCase() || 'unpaid';

    if (value === 'paid') return 'bg-green-100 text-green-700';
    if (value === 'failed') return 'bg-red-100 text-red-700';
    if (value === 'refunded') return 'bg-purple-100 text-purple-700';
    if (value === 'pending') return 'bg-yellow-100 text-yellow-700';

    return 'bg-orange-100 text-orange-700';
  };

  return (
    <main className="min-h-screen bg-[#FFF9F3] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#F28C28]">
              Manager Workspace
            </p>
            <h1 className="text-3xl font-bold text-[#252525]">
              Payment Management
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Monitor completed event payments and your catering revenue.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchPayments}
              disabled={loading}
              className="rounded-lg border border-[#EAEAEA] bg-white px-4 py-2.5 text-sm font-semibold text-[#252525] hover:bg-gray-50 disabled:opacity-50"
            >
              ↻ Refresh
            </button>

            <Link
              href="/dashboard/manager"
              className="rounded-lg bg-[#252525] px-4 py-2.5 text-sm font-semibold text-white hover:bg-black"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>

        <div className="mb-8 flex flex-wrap gap-2 rounded-xl border border-[#F1E8DF] bg-white p-3">
          <Link
            href="/dashboard/manager"
            className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100"
          >
            Overview
          </Link>
          <Link
            href="/dashboard/manager/packages"
            className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100"
          >
            Packages
          </Link>
          <Link
            href="/dashboard/manager/bookings"
            className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100"
          >
            Bookings
          </Link>
          <Link
            href="/dashboard/manager/events"
            className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100"
          >
            Events
          </Link>
          <Link
            href="/dashboard/manager/payments"
            className="rounded-lg bg-[#FFF4E8] px-4 py-2 text-sm font-semibold text-[#DB7414]"
          >
            Payments
          </Link>
          <Link
            href="/dashboard/manager/profile"
            className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100"
          >
            My Profile
          </Link>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: 'Completed Events',
              value: completedEvents.length,
              icon: '🎉',
            },
            {
              label: 'Awaiting Payment',
              value: awaitingPayments.length,
              icon: '⏳',
            },
            {
              label: 'Paid Events',
              value: paidEvents.length,
              icon: '✅',
            },
            {
              label: 'Total Revenue',
              value: `৳${totalRevenue.toLocaleString('en-BD')}`,
              icon: '💰',
            },
          ].map(item => (
            <div
              key={item.label}
              className="rounded-xl border border-[#F1E8DF] bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  {item.label}
                </p>
                <span className="text-2xl">{item.icon}</span>
              </div>
              <p className="mt-3 text-3xl font-bold text-[#252525]">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <section className="rounded-xl border border-[#F1E8DF] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[#252525]">
              Event Payment Records
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Payment records are displayed after an event is completed.
            </p>
          </div>

          <div className="mb-6 flex flex-wrap gap-2">
            {[
              { value: 'all', label: 'All Payments' },
              { value: 'unpaid', label: 'Awaiting Payment' },
              { value: 'paid', label: 'Paid' },
              { value: 'pending', label: 'Pending' },
              { value: 'failed', label: 'Failed' },
              { value: 'refunded', label: 'Refunded' },
            ].map(item => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  filter === item.value
                    ? 'bg-[#F28C28] text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="py-16 text-center text-gray-500">
              Loading payment records...
            </div>
          ) : filteredPayments.length === 0 ? (
            <div className="rounded-xl bg-gray-50 px-5 py-16 text-center">
              <div className="mb-3 text-4xl">💳</div>
              <h3 className="text-lg font-semibold text-[#252525]">
                No payment records found
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Completed catering events will appear here for payment
                monitoring.
              </p>
              <Link
                href="/dashboard/manager/events"
                className="mt-5 inline-block rounded-lg bg-[#F28C28] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#DB7414]"
              >
                View Events
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {filteredPayments.map(booking => (
                <article
                  key={booking._id}
                  className="rounded-xl border border-[#EAEAEA] p-5"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Booking ID: {booking._id}
                      </p>
                      <h3 className="mt-2 text-xl font-bold text-[#252525]">
                        {booking.packageName || 'Catering Package'}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        Customer: {booking.customerName || 'Customer'}
                      </p>
                    </div>

                    <span
                      className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${getPaymentStyle(
                        booking.paymentStatus,
                      )}`}
                    >
                      {getPaymentLabel(booking.paymentStatus)}
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <p className="text-xs text-gray-500">Customer Email</p>
                      <p className="mt-1 break-all font-semibold text-[#252525]">
                        {booking.customerEmail || 'Not available'}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Event Date</p>
                      <p className="mt-1 font-semibold text-[#252525]">
                        {formatDate(booking.eventDate)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Event Location</p>
                      <p className="mt-1 font-semibold text-[#252525]">
                        {booking.eventLocation || 'Not specified'}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Number of Guests</p>
                      <p className="mt-1 font-semibold text-[#252525]">
                        {booking.guestCount ?? 0}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Payment Amount</p>
                      <p className="mt-1 text-xl font-bold text-[#F28C28]">
                        ৳{(booking.totalAmount ?? 0).toLocaleString('en-BD')}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Event Status</p>
                      <p className="mt-1 font-semibold text-green-700">
                        Completed
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-gray-100 pt-4">
                    <p className="text-sm text-gray-500">
                      {booking.paymentStatus?.toLowerCase() === 'paid'
                        ? 'Payment received. This amount is included in your total revenue.'
                        : 'Waiting for customer payment. Payment status can only be updated after verified gateway payment.'}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
