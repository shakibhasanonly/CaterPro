'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';

import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

const stripePromise = publishableKey
  ? loadStripe(publishableKey)
  : Promise.resolve(null);

type MenuItem = {
  name: string;
  description: string;
  category: string;
  image?: string;
};

type SavedMenuItem = string | MenuItem;

type Booking = {
  _id: string;
  packageId?: string;
  packageName?: string;
  packageTitle?: string;
  packageImage?: string;
  eventDate?: string;
  eventLocation?: string;
  location?: string;
  guestCount?: number;
  pricePerPerson?: number;
  totalAmount?: number;
  totalPrice?: number;
  bookingStatus?: string;
  eventStatus?: string;
  paymentStatus?: string;
  menuItems?: SavedMenuItem[];
  specialInstructions?: string;
  createdAt?: string;
  customerName?: string;
  customerEmail?: string;
};

function formatDate(date?: string) {
  if (!date) return 'Not provided';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return 'Not provided';

  return parsedDate.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatStatus(status?: string) {
  if (!status) return 'Not available';

  return status
    .replaceAll('_', ' ')
    .replaceAll('-', ' ')
    .replace(/\b\w/g, letter => letter.toUpperCase());
}

function StatusBadge({ status }: { status?: string }) {
  const normalized = status?.toLowerCase() || '';

  let color = 'bg-gray-100 text-gray-700';

  if (['confirmed', 'completed', 'paid'].includes(normalized)) {
    color = 'bg-green-100 text-green-700';
  } else if (
    ['pending', 'preparation', 'in_progress', 'awaiting_payment'].includes(
      normalized,
    )
  ) {
    color = 'bg-amber-100 text-amber-700';
  } else if (
    ['cancelled', 'rejected', 'failed', 'refunded'].includes(normalized)
  ) {
    color = 'bg-red-100 text-red-700';
  }

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${color}`}
    >
      {formatStatus(status)}
    </span>
  );
}

function getMenuItemName(item: SavedMenuItem): string {
  return typeof item === 'string' ? item : item.name;
}

function PaymentForm({
  bookingId,
  onSuccess,
  onCancel,
}: {
  bookingId: string;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!stripe || !elements) {
      toast.error('Payment system is not ready. Please try again.');
      return;
    }

    setProcessing(true);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: 'if_required',
      });

      if (error) {
        throw new Error(error.message || 'Payment could not be completed.');
      }

      if (paymentIntent?.status !== 'succeeded') {
        throw new Error('Payment has not been completed yet.');
      }

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error('Session expired. Please login again.');
      }

      const response = await fetch(`${API_URL}/api/payments/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookingId,
          paymentIntentId: paymentIntent.id,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Payment verification failed.');
      }

      toast.success('Payment completed and verified successfully!');
      onSuccess();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Payment failed.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
      <PaymentElement />

      <button
        type="submit"
        disabled={!stripe || !elements || processing}
        className="w-full rounded-lg bg-[#F28C28] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#DB7414] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {processing ? 'Processing Payment...' : 'Pay Securely'}
      </button>

      <button
        type="button"
        onClick={onCancel}
        disabled={processing}
        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
      >
        Cancel
      </button>
    </form>
  );
}

function CustomerBookingDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params.id as string;

  const { data: session, isPending: sessionPending } = authClient.useSession();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [creatingPayment, setCreatingPayment] = useState(false);

  const fetchBooking = useCallback(async () => {
    const tokenResult = await authClient.token();
    const token = tokenResult.data?.token;

    if (!token) {
      throw new Error('Authentication token not found. Please log in again.');
    }

    const response = await fetch(`${API_URL}/api/bookings/${bookingId}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Unable to load booking details.');
    }

    const bookingData =
      result.booking || result.data?.booking || result.data || result;

    setBooking(bookingData);
  }, [bookingId]);

  useEffect(() => {
    if (sessionPending) return;

    if (!session?.user) {
      router.push('/login');
      return;
    }

    if (!bookingId) return;

    let active = true;

    const loadBooking = async () => {
      try {
        setLoading(true);
        setError('');
        await fetchBooking();
      } catch (err) {
        if (!active) return;

        const message =
          err instanceof Error
            ? err.message
            : 'Something went wrong while loading booking details.';

        setError(message);
        toast.error(message);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadBooking();

    return () => {
      active = false;
    };
  }, [bookingId, session, sessionPending, router, fetchBooking]);

  const handleStartPayment = async () => {
    if (!booking) return;

    if (!publishableKey) {
      toast.error('Stripe publishable key is not configured.');
      return;
    }

    try {
      setCreatingPayment(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error('Session expired. Please login again.');
      }

      const response = await fetch(`${API_URL}/api/payments/create-intent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ bookingId: booking._id }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to start payment.');
      }

      const secret = result.data?.clientSecret;

      if (!secret) {
        throw new Error('Payment session could not be created.');
      }

      setClientSecret(secret);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Unable to start payment.',
      );
    } finally {
      setCreatingPayment(false);
    }
  };

  const handlePaymentSuccess = async () => {
    setClientSecret('');

    try {
      await fetchBooking();
    } catch {
      toast.success('Payment verified. Refreshing booking details...');
      router.refresh();
    }
  };

  if (loading || sessionPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
          <p className="mt-4 text-sm text-gray-500">
            Loading booking details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-gray-200 bg-white p-8">
          <div className="text-4xl">!</div>
          <h2 className="mt-4 text-xl font-bold text-gray-900">
            Booking details unavailable
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            {error || 'We could not find this booking.'}
          </p>
          <Link
            href="/dashboard/customer/bookings"
            className="mt-6 inline-flex rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            Back to My Bookings
          </Link>
        </div>
      </div>
    );
  }

  const packageName =
    booking.packageName || booking.packageTitle || 'Catering Package';

  const total =
    booking.totalAmount ??
    booking.totalPrice ??
    (booking.pricePerPerson && booking.guestCount
      ? booking.pricePerPerson * booking.guestCount
      : 0);

  const canPay =
    booking.bookingStatus?.toLowerCase() === 'confirmed' &&
    booking.eventStatus?.toLowerCase() === 'completed' &&
    booking.paymentStatus?.toLowerCase() !== 'paid';

  return (
    <div className="min-h-screen bg-[#FAFCFE] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/dashboard/customer/bookings"
              className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-orange-600"
            >
              <span aria-hidden="true">←</span> Back to My Bookings
            </Link>
            <h1 className="text-2xl font-bold text-[#252525] sm:text-3xl">
              Booking Details
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Review your catering booking information.
            </p>
          </div>

          <StatusBadge status={booking.bookingStatus} />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              {booking.packageImage && (
                <div className="h-52 w-full overflow-hidden bg-gray-100">
                  <img
                    src={booking.packageImage}
                    alt={packageName}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-orange-500">
                  Selected Package
                </p>
                <h2 className="mt-2 text-xl font-bold text-gray-900">
                  {packageName}
                </h2>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">Booking ID</p>
                    <p className="mt-1 break-all text-sm font-semibold text-gray-800">
                      {booking._id}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Booking Date</p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {formatDate(booking.createdAt)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Event Date</p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {formatDate(booking.eventDate)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Event Location</p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {booking.eventLocation ||
                        booking.location ||
                        'Not provided'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Number of Guests</p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {booking.guestCount ?? 'Not provided'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">Price Per Person</p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      ৳{(booking.pricePerPerson ?? 0).toLocaleString('en-BD')}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900">
                Booking Status
              </h2>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs text-gray-500">Booking Approval</p>
                  <StatusBadge status={booking.bookingStatus} />
                </div>

                <div>
                  <p className="mb-2 text-xs text-gray-500">Event Progress</p>
                  <StatusBadge status={booking.eventStatus} />
                </div>

                <div>
                  <p className="mb-2 text-xs text-gray-500">Payment Status</p>
                  <StatusBadge status={booking.paymentStatus} />
                </div>
              </div>
            </section>

            {booking.menuItems && booking.menuItems.length > 0 && (
              <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold text-gray-900">
                  Selected Menu
                </h2>

                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {booking.menuItems.map((item, index) => (
                    <li
                      key={`${getMenuItemName(item)}-${index}`}
                      className="flex items-center gap-3 rounded-lg bg-[#FAFCFE] p-3 text-sm text-gray-700"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-600">
                        {index + 1}
                      </span>
                      <span className="break-words">
                        {getMenuItemName(item)}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {booking.specialInstructions && (
              <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold text-gray-900">
                  Special Instructions
                </h2>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-600">
                  {booking.specialInstructions}
                </p>
              </section>
            )}
          </div>

          <aside>
            <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900">
                Payment Summary
              </h2>

              <div className="mt-5 space-y-4 text-sm">
                <div className="flex justify-between gap-3 text-gray-600">
                  <span>Price per person</span>
                  <span className="font-medium text-gray-800">
                    ৳{(booking.pricePerPerson ?? 0).toLocaleString('en-BD')}
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-gray-600">
                  <span>Guests</span>
                  <span className="font-medium text-gray-800">
                    {booking.guestCount ?? 0}
                  </span>
                </div>

                <div className="border-t border-dashed border-gray-200 pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-gray-900">
                      Total Amount
                    </span>
                    <span className="text-xl font-bold text-orange-600">
                      ৳{total.toLocaleString('en-BD')}
                    </span>
                  </div>
                </div>
              </div>

              {booking.paymentStatus?.toLowerCase() === 'paid' ? (
                <div className="mt-6 rounded-xl bg-green-50 p-4">
                  <p className="text-sm font-semibold text-green-800">
                    Payment Completed
                  </p>
                  <p className="mt-1 text-xs leading-5 text-green-700">
                    Your payment has been successfully verified.
                  </p>
                </div>
              ) : canPay ? (
                <div className="mt-6 rounded-xl border border-orange-200 bg-orange-50 p-4">
                  <p className="text-sm font-semibold text-orange-800">
                    Your Event Is Completed
                  </p>
                  <p className="mt-1 text-xs leading-5 text-orange-700">
                    Complete the full payment for your catering event.
                  </p>

                  {!clientSecret ? (
                    <button
                      type="button"
                      onClick={() => void handleStartPayment()}
                      disabled={creatingPayment}
                      className="mt-4 w-full rounded-lg bg-[#F28C28] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#DB7414] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {creatingPayment ? 'Preparing Payment...' : 'Pay Now'}
                    </button>
                  ) : (
                    <Elements stripe={stripePromise} options={{ clientSecret }}>
                      <PaymentForm
                        bookingId={booking._id}
                        onSuccess={() => void handlePaymentSuccess()}
                        onCancel={() => setClientSecret('')}
                      />
                    </Elements>
                  )}
                </div>
              ) : (
                <div className="mt-6 rounded-xl bg-orange-50 p-4">
                  <p className="text-sm font-semibold text-orange-800">
                    Pay After Event Completion
                  </p>
                  <p className="mt-1 text-xs leading-5 text-orange-700">
                    Payment becomes available after your event is completed and
                    the booking is eligible for payment.
                  </p>
                </div>
              )}

              <Link
                href="/dashboard/customer/bookings"
                className="mt-6 flex w-full items-center justify-center rounded-lg border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                Back to My Bookings
              </Link>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function CustomerBookingDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <p className="text-sm text-gray-500">Loading booking details...</p>
        </div>
      }
    >
      <CustomerBookingDetailsContent />
    </Suspense>
  );
}
