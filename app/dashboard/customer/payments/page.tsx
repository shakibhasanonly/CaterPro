'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';

import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js';

interface Booking {
  _id: string;
  packageName: string;
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  totalAmount: number;
  bookingStatus: string;
  eventStatus: string;
  paymentStatus: string;
  transactionId?: string;
  paidAt?: string;
}

const API_URL = 'http://localhost:5000';

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

const stripePromise = publishableKey
  ? loadStripe(publishableKey)
  : Promise.resolve(null);

const filters = ['All Payments', 'Paid', 'Pending', 'Failed', 'Refunded'];

interface PaymentFormProps {
  bookingId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

function PaymentForm({ bookingId, onSuccess, onCancel }: PaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();

  const [processing, setProcessing] = useState(false);

  const handlePayment = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      toast.error('Payment system is not ready.');
      return;
    }

    setProcessing(true);

    try {
      const result = await stripe.confirmPayment({
        elements,
        redirect: 'if_required',
      });

      if (result.error) {
        toast.error(result.error.message || 'Payment could not be completed.');
        return;
      }

      if (result.paymentIntent?.status !== 'succeeded') {
        toast.info(
          'Payment is processing. Please check your payment history shortly.',
        );
        return;
      }

      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        throw new Error('Session expired. Please login again.');
      }

      const response = await fetch(`${API_URL}/api/payments/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${data.token}`,
        },
        body: JSON.stringify({
          bookingId,
          paymentIntentId: result.paymentIntent.id,
        }),
      });

      const verification = await response.json();

      if (!response.ok || !verification.success) {
        throw new Error(verification.message || 'Payment verification failed.');
      }

      toast.success('Payment completed successfully!');
      onSuccess();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Something went wrong.',
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handlePayment} className="mt-5">
      <PaymentElement />

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={!stripe || processing}
          className="flex-1 rounded-xl bg-[#F28C28] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#DB7414] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {processing ? 'Processing Payment...' : 'Pay Securely'}
        </button>

        <button
          type="button"
          onClick={onCancel}
          disabled={processing}
          className="rounded-xl border border-[#EAEAEA] px-5 py-3 text-sm font-semibold text-[#737373] hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>

      <p className="mt-4 text-center text-xs text-[#737373]">
        Secure payment powered by Stripe.
      </p>
    </form>
  );
}

export default function CustomerPaymentsPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeFilter, setActiveFilter] = useState('All Payments');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const [clientSecret, setClientSecret] = useState('');
  const [creatingPayment, setCreatingPayment] = useState(false);

  const getBookings = useCallback(async (signal?: AbortSignal) => {
    try {
      setError('');

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error('Session expired. Please login again.');
      }

      const response = await fetch(`${API_URL}/api/bookings`, {
        headers: {
          Authorization: `Bearer ${data.token}`,
        },
        cache: 'no-store',
        signal,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load payments.');
      }

      setBookings(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      if (signal?.aborted) return;

      const message =
        err instanceof Error ? err.message : 'Unable to load payment history.';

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

    getBookings(controller.signal);

    return () => controller.abort();
  }, [session, isPending, router, getBookings]);

  const paymentBookings = bookings.filter(
    booking =>
      booking.eventStatus === 'completed' || booking.paymentStatus !== 'unpaid',
  );

  const filteredBookings = paymentBookings.filter(booking => {
    if (activeFilter === 'All Payments') return true;

    if (activeFilter === 'Pending') {
      return (
        booking.paymentStatus === 'pending' ||
        booking.paymentStatus === 'unpaid'
      );
    }

    return booking.paymentStatus === activeFilter.toLowerCase();
  });

  const paidBookings = paymentBookings.filter(
    booking => booking.paymentStatus === 'paid',
  );

  const totalPaid = paidBookings.reduce(
    (total, booking) => total + Number(booking.totalAmount || 0),
    0,
  );

  const formatAmount = (amount: number) =>
    `৳${Number(amount || 0).toLocaleString('en-BD')}`;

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

  const getPaymentLabel = (status: string) => {
    if (status === 'unpaid') return 'Unpaid';

    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const getPaymentStyle = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-700';

      case 'failed':
        return 'bg-red-100 text-red-700';

      case 'refunded':
        return 'bg-purple-100 text-purple-700';

      default:
        return 'bg-amber-100 text-amber-700';
    }
  };

  const handleStartPayment = async (booking: Booking) => {
    if (!publishableKey) {
      toast.error('Stripe publishable key is not configured.');
      return;
    }

    setCreatingPayment(true);

    try {
      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error('Session expired. Please login again.');
      }

      const response = await fetch(`${API_URL}/api/payments/create-intent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${data.token}`,
        },
        body: JSON.stringify({
          bookingId: booking._id,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to start payment.');
      }

      if (!result.data?.clientSecret) {
        await getBookings();
        toast.success('Payment is already completed.');
        return;
      }

      setSelectedBooking(booking);
      setClientSecret(result.data.clientSecret);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Unable to start payment.',
      );
    } finally {
      setCreatingPayment(false);
    }
  };

  const handlePaymentSuccess = async () => {
    setSelectedBooking(null);
    setClientSecret('');
    await getBookings();
  };

  const closePayment = () => {
    setSelectedBooking(null);
    setClientSecret('');
  };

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
                className="rounded-lg px-4 py-3 text-sm font-medium text-[#737373] transition hover:bg-[#FFF4E8] hover:text-[#F28C28]"
              >
                My Bookings
              </Link>

              <Link
                href="/dashboard/customer/payments"
                className="rounded-lg bg-[#FFF4E8] px-4 py-3 text-sm font-semibold text-[#F28C28]"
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

          <section className="min-w-0">
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="mb-1 text-sm font-medium text-[#F28C28]">
                  Customer Dashboard
                </p>

                <h1 className="text-2xl font-bold text-[#252525] md:text-3xl">
                  Payment History
                </h1>

                <p className="mt-2 text-sm text-[#737373]">
                  View and manage your catering service payments.
                </p>
              </div>

              <Link
                href="/dashboard/customer/bookings"
                className="inline-flex items-center justify-center rounded-xl border border-[#F28C28] px-5 py-3 text-sm font-semibold text-[#F28C28] transition hover:bg-[#FFF4E8]"
              >
                View My Bookings
              </Link>
            </div>

            <div className="mb-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#EAEAEA] bg-white p-5">
                <p className="text-sm text-[#737373]">Total Payments</p>

                <h2 className="mt-2 text-2xl font-bold text-[#252525]">
                  {paidBookings.length}
                </h2>
              </div>

              <div className="rounded-2xl border border-[#EAEAEA] bg-white p-5">
                <p className="text-sm text-[#737373]">Total Amount Paid</p>

                <h2 className="mt-2 text-2xl font-bold text-[#F28C28]">
                  {formatAmount(totalPaid)}
                </h2>
              </div>
            </div>

            {selectedBooking && clientSecret && (
              <div className="mb-6 rounded-2xl border border-[#F28C28]/30 bg-white p-5 sm:p-7">
                <h2 className="text-xl font-bold text-[#252525]">
                  Complete Your Payment
                </h2>

                <p className="mt-2 text-sm text-[#737373]">
                  {selectedBooking.packageName}
                </p>

                <p className="mt-3 text-2xl font-bold text-[#F28C28]">
                  {formatAmount(selectedBooking.totalAmount)}
                </p>

                <div className="mt-5 border-t border-[#EAEAEA] pt-5">
                  <Elements
                    key={clientSecret}
                    stripe={stripePromise}
                    options={{ clientSecret }}
                  >
                    <PaymentForm
                      bookingId={selectedBooking._id}
                      onSuccess={handlePaymentSuccess}
                      onCancel={closePayment}
                    />
                  </Elements>
                </div>
              </div>
            )}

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

            {loading ? (
              <div className="flex min-h-[250px] items-center justify-center rounded-2xl border border-[#EAEAEA] bg-white">
                <p className="text-sm text-[#737373]">
                  Loading payment history...
                </p>
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
                <p className="font-semibold text-red-600">{error}</p>

                <button
                  type="button"
                  onClick={() => getBookings()}
                  className="mt-4 rounded-xl bg-[#F28C28] px-5 py-3 text-sm font-semibold text-white hover:bg-[#DB7414]"
                >
                  Try Again
                </button>
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-[#EAEAEA] bg-white px-5 py-12 text-center">
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF4E8] text-3xl">
                  💳
                </div>

                <h2 className="text-xl font-bold text-[#252525]">
                  No Payment History
                </h2>

                <p className="mt-2 max-w-md text-sm leading-6 text-[#737373]">
                  Your completed catering service payments will appear here.
                  Payments can be made after an event is completed.
                </p>

                <Link
                  href="/dashboard/customer/bookings"
                  className="mt-6 rounded-xl bg-[#F28C28] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#DB7414]"
                >
                  View My Bookings
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBookings.map(booking => (
                  <div
                    key={booking._id}
                    className="rounded-2xl border border-[#EAEAEA] bg-white p-5"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div>
                        <h3 className="text-lg font-bold text-[#252525]">
                          {booking.packageName}
                        </h3>

                        <p className="mt-2 text-sm text-[#737373]">
                          Event: {formatDate(booking.eventDate)}
                        </p>

                        <p className="mt-1 text-sm text-[#737373]">
                          Location: {booking.eventLocation}
                        </p>

                        <p className="mt-1 text-sm text-[#737373]">
                          Guests: {booking.guestCount}
                        </p>
                      </div>

                      <div className="sm:text-right">
                        <p className="text-xl font-bold text-[#F28C28]">
                          {formatAmount(booking.totalAmount)}
                        </p>

                        <span
                          className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getPaymentStyle(
                            booking.paymentStatus,
                          )}`}
                        >
                          {getPaymentLabel(booking.paymentStatus)}
                        </span>
                      </div>
                    </div>

                    {booking.transactionId && (
                      <p className="mt-4 break-all text-xs text-[#737373]">
                        Transaction ID: {booking.transactionId}
                      </p>
                    )}

                    <div className="mt-5 flex flex-col gap-3 border-t border-[#EAEAEA] pt-4 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-[#737373]">
                        Booking ID: {booking._id}
                      </p>

                      {booking.paymentStatus !== 'paid' &&
                        booking.eventStatus === 'completed' &&
                        booking.bookingStatus === 'confirmed' && (
                          <button
                            type="button"
                            disabled={creatingPayment}
                            onClick={() => handleStartPayment(booking)}
                            className="rounded-xl bg-[#F28C28] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#DB7414] disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {creatingPayment
                              ? 'Preparing Payment...'
                              : 'Pay Now'}
                          </button>
                        )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
