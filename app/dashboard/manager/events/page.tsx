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
  specialInstructions?: string;
}

const API_URL = 'http://localhost:5000';

const eventSteps = [
  { value: 'preparation', label: 'Preparation' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

export default function ManagerEventsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [filter, setFilter] = useState('all');

  const getToken = async () => {
    const result = await authClient.token();
    return result.data?.token;
  };

  const fetchEvents = useCallback(async () => {
    setLoading(true);

    try {
      const token = await getToken();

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
        throw new Error(result.message || 'Failed to load events.');
      }

      setBookings(result.data || []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to load events.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const confirmedBookings = useMemo(
    () => bookings.filter(booking => booking.bookingStatus === 'confirmed'),
    [bookings],
  );

  const events = useMemo(
    () =>
      confirmedBookings.filter(
        booking => booking.eventStatus !== 'not_started',
      ),
    [confirmedBookings],
  );

  const filteredEvents = useMemo(() => {
    if (filter === 'all') return confirmedBookings;

    return confirmedBookings.filter(booking => booking.eventStatus === filter);
  }, [confirmedBookings, filter]);

  const updateEventStatus = async (booking: Booking, nextStatus: string) => {
    const labels: Record<string, string> = {
      preparation: 'Preparation',
      in_progress: 'In Progress',
      completed: 'Completed',
    };

    setUpdatingId(booking._id);

    try {
      const token = await getToken();

      if (!token) {
        toast.error('Please login again.');
        return;
      }

      const response = await fetch(
        `${API_URL}/api/bookings/${booking._id}/event-status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ eventStatus: nextStatus }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to update event status.');
      }

      toast.success(`Event status updated to ${labels[nextStatus]}!`);
      await fetchEvents();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to update event status.',
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const getNextStep = (status: string) => {
    const index = eventSteps.findIndex(step => step.value === status);
    return eventSteps[index + 1];
  };

  const getStatusLabel = (status: string) => {
    if (status === 'not_started') return 'Not Started';
    if (status === 'preparation') return 'Preparation';
    if (status === 'in_progress') return 'In Progress';
    if (status === 'completed') return 'Completed';
    return status;
  };

  const formatDate = (date?: string) => {
    if (!date) return 'Not specified';

    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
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
              Event Management
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Track and manage your confirmed catering events.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchEvents}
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
            className="rounded-lg bg-[#FFF4E8] px-4 py-2 text-sm font-semibold text-[#DB7414]"
          >
            Events
          </Link>
          <Link
            href="/dashboard/manager/payments"
            className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100"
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
              label: 'Confirmed Events',
              value: confirmedBookings.length,
              icon: '📅',
            },
            {
              label: 'Not Started',
              value: confirmedBookings.filter(
                b => b.eventStatus === 'not_started',
              ).length,
              icon: '⏳',
            },
            {
              label: 'In Progress',
              value: confirmedBookings.filter(
                b => b.eventStatus === 'in_progress',
              ).length,
              icon: '🔄',
            },
            {
              label: 'Completed Events',
              value: confirmedBookings.filter(
                b => b.eventStatus === 'completed',
              ).length,
              icon: '🎉',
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
              Catering Events
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Manage the progress of your confirmed bookings.
            </p>
          </div>

          <div className="mb-6 flex flex-wrap gap-2">
            {[
              { value: 'all', label: 'All Events' },
              { value: 'not_started', label: 'Not Started' },
              { value: 'preparation', label: 'Preparation' },
              { value: 'in_progress', label: 'In Progress' },
              { value: 'completed', label: 'Completed' },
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
              Loading events...
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="rounded-xl bg-gray-50 px-5 py-16 text-center">
              <div className="mb-3 text-4xl">📅</div>
              <h3 className="text-lg font-semibold text-[#252525]">
                No events found
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Confirmed customer bookings will appear here.
              </p>
              <Link
                href="/dashboard/manager/bookings"
                className="mt-5 inline-block rounded-lg bg-[#F28C28] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#DB7414]"
              >
                View Booking Requests
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {filteredEvents.map(booking => {
                const nextStep = getNextStep(booking.eventStatus);

                return (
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

                      <span className="w-fit rounded-full bg-[#FFF4E8] px-4 py-2 text-sm font-semibold text-[#DB7414]">
                        {getStatusLabel(booking.eventStatus)}
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                        <p className="text-xs text-gray-500">
                          Number of Guests
                        </p>
                        <p className="mt-1 font-semibold text-[#252525]">
                          {booking.guestCount ?? 0}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Customer Email</p>
                        <p className="mt-1 break-all font-semibold text-[#252525]">
                          {booking.customerEmail || 'Not available'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Total Amount</p>
                        <p className="mt-1 font-semibold text-[#252525]">
                          ৳{(booking.totalAmount ?? 0).toLocaleString('en-BD')}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Payment Status</p>
                        <p className="mt-1 font-semibold capitalize text-[#252525]">
                          {booking.paymentStatus || 'Unpaid'}
                        </p>
                      </div>
                    </div>

                    {booking.specialInstructions && (
                      <div className="mt-5 rounded-lg bg-gray-50 p-4">
                        <p className="text-xs font-semibold text-gray-500">
                          Special Instructions
                        </p>
                        <p className="mt-1 text-sm text-gray-700">
                          {booking.specialInstructions}
                        </p>
                      </div>
                    )}

                    <div className="mt-6 border-t border-gray-100 pt-5">
                      <p className="mb-3 text-sm font-semibold text-[#252525]">
                        Event Progress
                      </p>

                      <div className="mb-5 flex flex-wrap gap-2">
                        {[
                          { value: 'preparation', label: 'Preparation' },
                          { value: 'in_progress', label: 'In Progress' },
                          { value: 'completed', label: 'Completed' },
                        ].map(step => {
                          const currentIndex = eventSteps.findIndex(
                            item => item.value === booking.eventStatus,
                          );
                          const stepIndex = eventSteps.findIndex(
                            item => item.value === step.value,
                          );

                          return (
                            <span
                              key={step.value}
                              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                                booking.eventStatus === step.value ||
                                currentIndex > stepIndex
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-gray-100 text-gray-500'
                              }`}
                            >
                              {step.label}
                            </span>
                          );
                        })}
                      </div>

                      {nextStep ? (
                        <button
                          onClick={() =>
                            updateEventStatus(booking, nextStep.value)
                          }
                          disabled={updatingId === booking._id}
                          className="rounded-lg bg-[#F28C28] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#DB7414] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {updatingId === booking._id
                            ? 'Updating...'
                            : `Move to ${nextStep.label}`}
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
