'use client';

import { Suspense, type FormEvent, use, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';

interface MenuItem {
  name: string;
  description: string;
  category: string;
  image?: string;
}

type SavedMenuItem = string | MenuItem;

interface CateringPackage {
  _id: string;
  name: string;
  description: string;
  category: string;
  image: string;
  pricePerPerson: number;
  minGuests: number;
  menuItems: SavedMenuItem[];
  additionalInfo?: string;
  isActive: boolean;
}

interface PageProps {
  params: Promise<{ id: string }>;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

function PackageDetailsContent({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [packageData, setPackageData] = useState<CateringPackage | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [eventDate, setEventDate] = useState('');
  const [minDateString, setMinDateString] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [guestCount, setGuestCount] = useState(0);
  const [specialInstructions, setSpecialInstructions] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);

      const formattedDate = [
        tomorrow.getFullYear(),
        String(tomorrow.getMonth() + 1).padStart(2, '0'),
        String(tomorrow.getDate()).padStart(2, '0'),
      ].join('-');

      setMinDateString(formattedDate);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPackage() {
      try {
        const response = await fetch(`${API_URL}/api/packages/${id}`, {
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Package not found.');
        }

        setPackageData(result.data);
        setGuestCount(result.data.minGuests);
      } catch (error) {
        if (controller.signal.aborted) return;

        toast.error(
          error instanceof Error ? error.message : 'Failed to load package.',
        );

        setPackageData(null);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPackage();

    return () => controller.abort();
  }, [id]);

  const getToken = async () => {
    const { data, error } = await authClient.token();

    if (error || !data?.token) {
      throw new Error('Your session has expired. Please login again.');
    }

    return data.token;
  };

  const estimatedAmount = (packageData?.pricePerPerson || 0) * guestCount;

  const handleBooking = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!session) {
      toast.error('Please login to book this package.');
      router.push('/login');
      return;
    }

    if (!packageData) {
      toast.error('Package information is unavailable.');
      return;
    }

    if (!eventDate || !eventLocation.trim()) {
      toast.error('Please complete all required fields.');
      return;
    }

    if (!Number.isInteger(guestCount) || guestCount < packageData.minGuests) {
      toast.error(`Minimum ${packageData.minGuests} guests are required.`);
      return;
    }

    try {
      setSubmitting(true);

      const token = await getToken();

      const response = await fetch(`${API_URL}/api/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          packageId: packageData._id,
          eventDate: new Date(`${eventDate}T12:00:00`).toISOString(),
          eventLocation: eventLocation.trim(),
          guestCount,
          specialInstructions: specialInstructions.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Booking request failed.');
      }

      toast.success('Booking request submitted successfully!');
      router.push('/dashboard/customer/bookings');
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || isPending) {
    return (
      <main className="container-shell section-padding">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-64 rounded bg-gray-200" />
          <div className="h-80 rounded-2xl bg-gray-200" />
          <div className="h-40 rounded-2xl bg-gray-200" />
        </div>
      </main>
    );
  }

  if (!packageData) {
    return (
      <main className="container-shell section-padding text-center">
        <h1 className="text-3xl font-bold text-[#252525]">Package Not Found</h1>

        <p className="mt-3 text-gray-500">
          This package may have been removed or is no longer available.
        </p>

        <Link href="/packages" className="primary-button mt-6 inline-flex">
          Browse Packages
        </Link>
      </main>
    );
  }

  return (
    <main className="container-shell section-padding">
      <Link
        href="/packages"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#F28C28] hover:text-[#DB7414]"
      >
        ← Back to Packages
      </Link>

      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2">
        <div>
          <div className="relative h-72 overflow-hidden rounded-2xl bg-[#FFF4E8] sm:h-96">
            {packageData.image ? (
              <Image
                src={packageData.image}
                alt={packageData.name}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-gray-400">
                No Image Available
              </div>
            )}
          </div>

          <div className="mt-6">
            <span className="rounded-full bg-[#FFF4E8] px-4 py-2 text-sm font-semibold text-[#DB7414]">
              {packageData.category}
            </span>

            <h1 className="mt-5 text-3xl font-bold text-[#252525] sm:text-4xl">
              {packageData.name}
            </h1>

            <p className="mt-4 leading-7 text-gray-600">
              {packageData.description}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="surface-card p-5">
                <p className="text-sm text-gray-500">Price Per Person</p>
                <p className="mt-2 text-2xl font-bold text-[#F28C28]">
                  ৳{packageData.pricePerPerson.toLocaleString('en-BD')}
                </p>
              </div>

              <div className="surface-card p-5">
                <p className="text-sm text-gray-500">Minimum Guests</p>
                <p className="mt-2 text-2xl font-bold text-[#252525]">
                  {packageData.minGuests}
                </p>
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <div className="surface-card mt-8 p-6">
            <h2 className="text-xl font-bold text-[#252525]">
              Menu Highlights
            </h2>

            {packageData.menuItems?.length ? (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {packageData.menuItems.map((item, index) => (
                  <article
                    key={`${typeof item === 'string' ? item : item.name}-${index}`}
                    className="overflow-hidden rounded-xl border border-gray-100 bg-white"
                  >
                    {typeof item !== 'string' && item.image && (
                      <div className="relative h-40 bg-[#FFF4E8]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}

                    <div className="p-4">
                      <div className="flex items-start gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFF4E8] text-sm text-[#F28C28]">
                          ✓
                        </span>

                        <div className="min-w-0">
                          <h3 className="font-semibold text-[#252525]">
                            {typeof item === 'string' ? item : item.name}
                          </h3>

                          {typeof item !== 'string' && (
                            <>
                              {item.category && (
                                <p className="mt-1 text-xs font-semibold text-[#DB7414]">
                                  {item.category}
                                </p>
                              )}

                              {item.description && (
                                <p className="mt-2 text-sm leading-6 text-gray-600">
                                  {item.description}
                                </p>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-gray-500">
                No menu information available.
              </p>
            )}
          </div>

          {packageData.additionalInfo && (
            <div className="surface-card mt-6 p-6">
              <h2 className="text-xl font-bold text-[#252525]">
                Additional Information
              </h2>

              <p className="mt-3 leading-7 text-gray-600">
                {packageData.additionalInfo}
              </p>
            </div>
          )}
        </div>

        {/* Booking Form */}
        <div className="surface-card p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-[#252525]">
            Book This Package
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Submit your event details to request a booking.
          </p>

          {!session && (
            <div className="mt-5 rounded-xl bg-[#FFF4E8] p-4 text-sm text-[#9A5718]">
              Please login to submit a booking request.
              <Link href="/login" className="ml-1 font-bold underline">
                Login here
              </Link>
            </div>
          )}

          <form onSubmit={handleBooking} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="eventDate"
                className="mb-2 block text-sm font-semibold text-[#252525]"
              >
                Event Date *
              </label>

              <input
                id="eventDate"
                type="date"
                min={minDateString || undefined}
                value={eventDate}
                onChange={e => setEventDate(e.target.value)}
                required
                className="w-full rounded-xl border border-[#EAEAEA] px-4 py-3 outline-none focus:border-[#F28C28]"
              />
            </div>

            <div>
              <label
                htmlFor="eventLocation"
                className="mb-2 block text-sm font-semibold text-[#252525]"
              >
                Event Location *
              </label>

              <input
                id="eventLocation"
                type="text"
                value={eventLocation}
                onChange={e => setEventLocation(e.target.value)}
                placeholder="Enter your event address"
                required
                className="w-full rounded-xl border border-[#EAEAEA] px-4 py-3 outline-none focus:border-[#F28C28]"
              />
            </div>

            <div>
              <label
                htmlFor="guestCount"
                className="mb-2 block text-sm font-semibold text-[#252525]"
              >
                Number of Guests *
              </label>

              <input
                id="guestCount"
                type="number"
                min={packageData.minGuests}
                step="1"
                value={guestCount}
                onChange={e => setGuestCount(Number(e.target.value))}
                required
                className="w-full rounded-xl border border-[#EAEAEA] px-4 py-3 outline-none focus:border-[#F28C28]"
              />

              <p className="mt-2 text-xs text-gray-500">
                Minimum {packageData.minGuests} guests required.
              </p>
            </div>

            <div>
              <label
                htmlFor="specialInstructions"
                className="mb-2 block text-sm font-semibold text-[#252525]"
              >
                Special Instructions
              </label>

              <textarea
                id="specialInstructions"
                rows={4}
                value={specialInstructions}
                onChange={e => setSpecialInstructions(e.target.value)}
                placeholder="Any special requests or requirements?"
                className="w-full resize-y rounded-xl border border-[#EAEAEA] px-4 py-3 outline-none focus:border-[#F28C28]"
              />
            </div>

            <div className="rounded-xl bg-[#FFF4E8] p-5">
              <p className="text-sm font-medium text-gray-600">
                Estimated Total Amount
              </p>

              <p className="mt-2 text-3xl font-bold text-[#F28C28]">
                ৳{estimatedAmount.toLocaleString('en-BD')}
              </p>

              <p className="mt-2 text-xs text-gray-500">
                {guestCount} guests × ৳
                {packageData.pricePerPerson.toLocaleString('en-BD')} per person.
                Final amount is calculated by the server.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting || !session}
              className="primary-button w-full disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Submitting Request...' : 'Submit Booking Request'}
            </button>

            <p className="text-center text-xs text-gray-500">
              Your booking will remain pending until the manager reviews it.
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}

export default function PackageDetailsPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="container-shell section-padding">
          <p className="text-gray-500">Loading package details...</p>
        </main>
      }
    >
      <PackageDetailsContent params={params} />
    </Suspense>
  );
}
