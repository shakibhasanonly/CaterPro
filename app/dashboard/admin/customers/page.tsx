'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';

type Customer = {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  image?: string;
  role: string;
  createdAt?: string;
};

type Pagination = {
  totalUsers: number;
  currentPage: number;
  totalPages: number;
  limit: number;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function AdminCustomersPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    totalUsers: 0,
    currentPage: 1,
    totalPages: 1,
    limit: 10,
  });
  const [loading, setLoading] = useState(true);

  const getHeaders = useCallback(async () => {
    const { data, error } = await authClient.token();

    if (error || !data?.token) {
      throw new Error('Authentication token not found. Please login again.');
    }

    return {
      Authorization: `Bearer ${data.token}`,
      'Content-Type': 'application/json',
    };
  }, []);

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);

      const headers = await getHeaders();
      const params = new URLSearchParams({
        role: 'customer',
        page: String(page),
        limit: '10',
      });

      if (search.trim()) {
        params.set('search', search.trim());
      }

      const response = await fetch(
        `${API_URL}/api/admin/users?${params.toString()}`,
        { headers, cache: 'no-store' },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load customers.');
      }

      setCustomers(Array.isArray(result.data) ? result.data : []);
      setPagination(result.pagination);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Unable to load customers.',
      );
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }, [getHeaders, page, search]);

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace('/login');
      return;
    }

    const role = (session.user as typeof session.user & { role?: string }).role;

    if (role !== 'admin') {
      router.replace(
        role === 'manager' ? '/dashboard/manager' : '/dashboard/customer',
      );
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || !session) return;

    const role = (session.user as typeof session.user & { role?: string }).role;
    if (role !== 'admin') return;

    const timer = window.setTimeout(() => {
      void fetchCustomers();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPending, session, fetchCustomers]);

  if (isPending || !session) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
      </div>
    );
  }

  const role = (session.user as typeof session.user & { role?: string }).role;

  if (role !== 'admin') {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-gray-500">Redirecting...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF9F3]">
      <div className="container-shell py-6 sm:py-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-medium text-orange-600">
              Administrator Workspace
            </p>
            <h1 className="text-2xl font-bold text-[#252525] sm:text-3xl">
              Customer Management
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              View customer accounts and their account information.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => void fetchCustomers()}
              disabled={loading}
              className="secondary-button"
            >
              ↻ Refresh Customers
            </button>
            <Link
              href="/dashboard/admin"
              className="secondary-button text-center"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-[#F1E8DF] bg-white">
          <div className="border-b border-gray-100 p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-[#252525]">
                  All Customers
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Search customers by name or email.
                </p>
              </div>
              <span className="w-fit rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                {pagination.totalUsers} Customers
              </span>
            </div>

            <input
              type="search"
              value={search}
              onChange={event => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search by customer name or email..."
              className="mt-4 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            />
          </div>

          {loading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3].map(item => (
                <div
                  key={item}
                  className="h-16 animate-pulse rounded-xl bg-gray-100"
                />
              ))}
            </div>
          ) : customers.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-3xl">👥</p>
              <h3 className="mt-3 font-semibold text-[#252525]">
                No Customers Found
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Try another search term.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {customers.map(customer => {
                const customerId = customer._id || customer.id;

                return (
                  <div
                    key={customerId || customer.email}
                    className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {customer.image ? (
                        <img
                          src={customer.image}
                          alt=""
                          className="h-11 w-11 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-700">
                          {customer.name?.charAt(0)?.toUpperCase() || 'C'}
                        </div>
                      )}

                      <div className="min-w-0">
                        <h3 className="break-words font-semibold text-[#252525]">
                          {customer.name}
                        </h3>
                        <p className="break-all text-sm text-gray-500">
                          {customer.email}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          Joined{' '}
                          {customer.createdAt
                            ? new Date(customer.createdAt).toLocaleDateString(
                                'en-GB',
                                {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                },
                              )
                            : 'N/A'}
                        </p>
                      </div>
                    </div>

                    {customerId ? (
                      <Link
                        href={`/dashboard/admin/customers/${customerId}`}
                        className="rounded-lg bg-orange-50 px-4 py-2 text-center text-sm font-semibold text-orange-700 transition hover:bg-orange-100"
                      >
                        View Details →
                      </Link>
                    ) : (
                      <span className="text-xs text-gray-400">
                        Customer ID unavailable
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex flex-col justify-between gap-3 border-t border-gray-100 p-4 sm:flex-row sm:items-center">
            <p className="text-sm text-gray-500">
              Page {pagination.currentPage} of{' '}
              {Math.max(1, pagination.totalPages)}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage(current => current - 1)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= pagination.totalPages || loading}
                onClick={() => setPage(current => current + 1)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
