'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';

interface Customer {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: string;
  isActive?: boolean;
  createdAt: string;
  updatedAt?: string;
}

function CustomerDetailsContent() {
  const router = useRouter();
  const params = useParams();
  const customerId = params.id as string;

  const { data: session, isPending } = authClient.useSession();

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCustomer = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const tokenResponse = await authClient.token();
      const token = tokenResponse.data?.token;

      if (!token) {
        throw new Error('Authentication token not found.');
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/admin/users/${customerId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: 'no-store',
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to load customer details.');
      }

      const user = result.data ?? result.user ?? result;

      if (!user?._id) {
        throw new Error('Customer information not found.');
      }

      setCustomer(user);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Something went wrong.';

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace('/login');
      return;
    }

    const role = (session.user as { role?: string }).role;

    if (role !== 'admin') {
      router.replace(
        role === 'manager' ? '/dashboard/manager' : '/dashboard/customer',
      );
      return;
    }

    const timer = window.setTimeout(() => {
      void fetchCustomer();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [session, isPending, router, fetchCustomer]);

  if (isPending || loading) {
    return (
      <div className="min-h-screen bg-[#FAFCFE] p-4 sm:p-6">
        <div className="mx-auto max-w-5xl animate-pulse space-y-5">
          <div className="h-8 w-56 rounded bg-gray-200" />
          <div className="h-64 rounded-2xl bg-gray-200" />
        </div>
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="min-h-screen bg-[#FAFCFE] px-4 py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm sm:p-8">
          <h1 className="text-xl font-bold text-gray-900">
            Customer Details Not Available
          </h1>

          <p className="mt-3 break-words text-sm text-gray-500">
            {error || 'Unable to find this customer.'}
          </p>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              onClick={() => void fetchCustomer()}
              className="rounded-lg bg-[#F28C28] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
            >
              Try Again
            </button>

            <Link
              href="/dashboard/admin/customers"
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Back to Customers
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const joinedDate = customer.createdAt
    ? new Date(customer.createdAt).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : 'Not available';

  const updatedDate = customer.updatedAt
    ? new Date(customer.updatedAt).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : 'Not available';

  return (
    <main className="min-h-screen bg-[#FAFCFE] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <Link
            href="/dashboard/admin/customers"
            className="text-sm font-semibold text-[#C47B32] hover:underline"
          >
            ← Back to Customers
          </Link>

          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C47B32] sm:text-sm">
              Administrator Workspace
            </p>

            <h1 className="mt-2 text-2xl font-bold text-[#173B57] sm:text-3xl">
              Customer Details
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              View the customer's account information.
            </p>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="bg-[#173B57] px-5 py-7 sm:px-8 sm:py-8">
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              {customer.image ? (
                <img
                  src={customer.image}
                  alt={customer.name}
                  className="h-20 w-20 rounded-full border-4 border-white/20 object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/15 text-3xl font-bold text-white">
                  {customer.name?.charAt(0)?.toUpperCase() || 'C'}
                </div>
              )}

              <div className="min-w-0 text-center sm:text-left">
                <h2 className="break-words text-xl font-bold text-white sm:text-2xl">
                  {customer.name}
                </h2>
                <p className="mt-1 break-all text-sm text-white/75">
                  {customer.email}
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-8">
            <h3 className="mb-6 text-lg font-bold text-[#173B57]">
              Account Information
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
              <div className="rounded-xl bg-[#FAFCFE] p-4 sm:p-5">
                <p className="text-sm text-gray-500">Full Name</p>
                <p className="mt-2 break-words font-semibold text-gray-900">
                  {customer.name || 'Not available'}
                </p>
              </div>

              <div className="rounded-xl bg-[#FAFCFE] p-4 sm:p-5">
                <p className="text-sm text-gray-500">Email Address</p>
                <p className="mt-2 break-all font-semibold text-gray-900">
                  {customer.email}
                </p>
              </div>

              <div className="rounded-xl bg-[#FAFCFE] p-4 sm:p-5">
                <p className="text-sm text-gray-500">Account Role</p>
                <p className="mt-2 font-semibold capitalize text-gray-900">
                  {customer.role}
                </p>
              </div>

              <div className="rounded-xl bg-[#FAFCFE] p-4 sm:p-5">
                <p className="text-sm text-gray-500">Account Status</p>
                <p className="mt-2">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                      customer.isActive === false
                        ? 'bg-red-100 text-red-700'
                        : 'bg-green-100 text-green-700'
                    }`}
                  >
                    {customer.isActive === false ? 'Inactive' : 'Active'}
                  </span>
                </p>
              </div>

              <div className="rounded-xl bg-[#FAFCFE] p-4 sm:p-5">
                <p className="text-sm text-gray-500">Joined Date</p>
                <p className="mt-2 font-semibold text-gray-900">{joinedDate}</p>
              </div>

              <div className="rounded-xl bg-[#FAFCFE] p-4 sm:p-5">
                <p className="text-sm text-gray-500">Last Updated</p>
                <p className="mt-2 font-semibold text-gray-900">
                  {updatedDate}
                </p>
              </div>
            </div>

            <div className="mt-8 border-t border-gray-100 pt-6">
              <Link
                href="/dashboard/admin/customers"
                className="inline-flex w-full justify-center rounded-lg bg-[#F28C28] px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 sm:w-auto"
              >
                Back to Customer List
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function AdminCustomerDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAFCFE] p-4 sm:p-6">
          <div className="mx-auto max-w-5xl animate-pulse space-y-5">
            <div className="h-8 w-56 rounded bg-gray-200" />
            <div className="h-64 rounded-2xl bg-gray-200" />
          </div>
        </div>
      }
    >
      <CustomerDetailsContent />
    </Suspense>
  );
}
