'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';

type Transaction = {
  _id: string;
  bookingId?: string;
  paymentIntentId?: string;
  transactionId?: string;
  customerId?: string;
  customerName?: string;
  customerEmail?: string;
  managerId?: string;
  managerName?: string;
  manager?: { name?: string; email?: string };
  packageName?: string;
  amount: number;
  currency?: string;
  method?: string;
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  paidAt?: string;
  createdAt?: string;
};

type AwaitingPayment = {
  _id: string;
  customerName?: string;
  customerEmail?: string;
  managerName?: string;
  packageName?: string;
  totalAmount?: number;
  eventDate?: string;
  bookingStatus?: string;
  eventStatus?: string;
  paymentStatus?: string;
};

type Summary = {
  totalTransactions?: number;
  paidTransactions?: number;
  pendingTransactions?: number;
  failedTransactions?: number;
  refundedTransactions?: number;
  totalRevenue?: number;
  pendingAmount?: number;
  failedAmount?: number;
  refundedAmount?: number;
};

type Pagination = {
  currentPage: number;
  totalPages: number;
  totalTransactions: number;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const money = (amount: number) =>
  `৳${Number(amount || 0).toLocaleString('en-BD')}`;

const dateText = (date?: string) => {
  if (!date) return '—';

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return '—';

  return parsed.toLocaleDateString('en-BD', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const statusStyle: Record<string, string> = {
  paid: 'bg-green-50 text-green-700',
  pending: 'bg-yellow-50 text-yellow-700',
  failed: 'bg-red-50 text-red-700',
  refunded: 'bg-purple-50 text-purple-700',
};

export default function AdminTransactionsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [awaitingPayments, setAwaitingPayments] = useState<AwaitingPayment[]>(
    [],
  );
  const [summary, setSummary] = useState<Summary>({});
  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    totalPages: 1,
    totalTransactions: 0,
  });

  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<Transaction | null>(null);

  const getHeaders = useCallback(async () => {
    const { data: tokenData, error: tokenError } = await authClient.token();

    if (tokenError || !tokenData?.token) {
      throw new Error('Authentication token not found. Please login again.');
    }

    return {
      Authorization: `Bearer ${tokenData.token}`,
      'Content-Type': 'application/json',
    };
  }, []);

  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const headers = await getHeaders();

      const params = new URLSearchParams({
        page: String(page),
        limit: '10',
      });

      if (status !== 'all') params.set('status', status);
      if (search.trim()) params.set('search', search.trim());

      const response = await fetch(
        `${API_URL}/api/admin/transactions?${params.toString()}`,
        {
          headers,
          cache: 'no-store',
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load transactions.');
      }

      setTransactions(Array.isArray(result.data) ? result.data : []);

      // Backend currently returns awaitingPayment (singular).
      setAwaitingPayments(
        Array.isArray(result.awaitingPayment)
          ? result.awaitingPayment
          : Array.isArray(result.awaitingPayments)
            ? result.awaitingPayments
            : [],
      );

      setSummary(result.summary || {});
      setPagination(
        result.pagination || {
          currentPage: 1,
          totalPages: 1,
          totalTransactions: 0,
        },
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to load transactions.';

      setError(message);
      setTransactions([]);
      setAwaitingPayments([]);
      setSummary({});
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [getHeaders, page, search, status]);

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
      void fetchTransactions();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPending, session, fetchTransactions]);

  if (isPending || !session) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
      </div>
    );
  }

  const userRole = (session.user as typeof session.user & { role?: string })
    .role;

  if (userRole !== 'admin') {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-gray-500">Redirecting...</p>
      </div>
    );
  }

  const stats = [
    {
      label: 'Total Transactions',
      value: summary.totalTransactions ?? pagination.totalTransactions,
      icon: '💳',
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Successful Payments',
      value: summary.paidTransactions ?? 0,
      icon: '✓',
      color: 'bg-green-50 text-green-600',
    },
    {
      label: 'Pending Payments',
      value: summary.pendingTransactions ?? 0,
      icon: '⏳',
      color: 'bg-yellow-50 text-yellow-700',
    },
    {
      label: 'Total Revenue',
      value: money(summary.totalRevenue ?? 0),
      icon: '৳',
      color: 'bg-orange-50 text-orange-600',
    },
  ];

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#FFF9F3]">
      <div className="container-shell py-6 sm:py-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/dashboard/admin"
              className="text-sm font-medium text-orange-600 hover:underline"
            >
              ← Admin Dashboard
            </Link>

            <p className="mb-2 mt-4 text-sm font-medium text-orange-600">
              Administration Panel
            </p>

            <h1 className="text-2xl font-bold text-[#252525] sm:text-3xl">
              Transactions Management
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Monitor platform payments, revenue and awaiting payments.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void fetchTransactions()}
            disabled={loading}
            className="secondary-button w-full sm:w-auto"
          >
            ↻ Refresh Transactions
          </button>
        </div>

        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {stats.map(item => (
            <div
              key={item.label}
              className="min-w-0 rounded-2xl border border-[#F1E8DF] bg-white p-4 sm:p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs leading-5 text-gray-500 sm:text-sm">
                  {item.label}
                </p>
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.color}`}
                >
                  {item.icon}
                </span>
              </div>

              <p className="mt-4 break-words text-xl font-bold text-[#252525] sm:text-2xl">
                {loading ? '—' : item.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            { label: 'Failed', value: summary.failedTransactions ?? 0 },
            { label: 'Refunded', value: summary.refundedTransactions ?? 0 },
            {
              label: 'Pending Amount',
              value: money(summary.pendingAmount ?? 0),
            },
          ].map(item => (
            <div
              key={item.label}
              className="rounded-xl border border-[#F1E8DF] bg-white p-4"
            >
              <p className="text-xs text-gray-500">{item.label}</p>
              <p className="mt-2 break-words text-lg font-bold text-[#252525]">
                {loading ? '—' : item.value}
              </p>
            </div>
          ))}
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => void fetchTransactions()}
              className="mt-2 text-sm font-semibold text-red-700 underline"
            >
              Try Again
            </button>
          </div>
        )}

        <section className="mb-6 overflow-hidden rounded-2xl border border-[#F1E8DF] bg-white">
          <div className="border-b border-gray-100 p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-[#252525]">
                  All Transactions
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  View payment records across the CaterPro platform.
                </p>
              </div>

              <span className="w-fit rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                {pagination.totalTransactions} Records
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_190px]">
              <input
                type="search"
                value={search}
                onChange={event => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search customer, manager or transaction..."
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              />

              <select
                value={status}
                onChange={event => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-400"
              >
                <option value="all">All Statuses</option>
                <option value="paid">Successful / Paid</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3, 4].map(item => (
                <div
                  key={item}
                  className="h-16 animate-pulse rounded-xl bg-gray-100"
                />
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-3xl">💳</p>
              <h3 className="mt-3 font-semibold text-[#252525]">
                No Transactions Found
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                No payment records match your current search or filter.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                    <tr>
                      <th className="px-5 py-4">Transaction</th>
                      <th className="px-5 py-4">Customer</th>
                      <th className="px-5 py-4">Manager</th>
                      <th className="px-5 py-4">Package</th>
                      <th className="px-5 py-4">Amount</th>
                      <th className="px-5 py-4">Method</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Date</th>
                      <th className="px-5 py-4">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {transactions.map(item => (
                      <tr key={item._id} className="hover:bg-orange-50/40">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-[#252525]">
                            {item.transactionId || item.paymentIntentId || '—'}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-medium text-[#252525]">
                            {item.customerName || '—'}
                          </p>
                          <p className="text-xs text-gray-500">
                            {item.customerEmail || '—'}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {item.managerName ||
                            item.manager?.name ||
                            item.managerId ||
                            '—'}
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {item.packageName || '—'}
                        </td>

                        <td className="px-5 py-4 font-semibold text-[#252525]">
                          {money(item.amount)}
                        </td>

                        <td className="px-5 py-4 capitalize text-gray-600">
                          {item.method || '—'}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                              statusStyle[item.status] ||
                              'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {dateText(item.paidAt || item.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => setSelected(item)}
                            className="font-semibold text-orange-600 hover:underline"
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col justify-between gap-3 border-t border-gray-100 p-4 sm:flex-row sm:items-center">
                <p className="text-xs text-gray-500 sm:text-sm">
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
            </>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl border border-yellow-200 bg-white">
          <div className="border-b border-yellow-100 bg-yellow-50/70 p-4 sm:p-5">
            <h2 className="text-lg font-bold text-[#252525]">
              Awaiting Customer Payment
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Completed catering events for which payment is still outstanding.
            </p>
          </div>

          {loading ? (
            <div className="p-5">
              <div className="h-16 animate-pulse rounded-xl bg-gray-100" />
            </div>
          ) : awaitingPayments.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-2xl">✓</p>
              <p className="mt-2 font-semibold text-[#252525]">
                No Awaiting Payments
              </p>
              <p className="mt-1 text-sm text-gray-500">
                There are no completed unpaid bookings right now.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Manager</th>
                    <th className="px-5 py-4">Package</th>
                    <th className="px-5 py-4">Event Date</th>
                    <th className="px-5 py-4">Amount Due</th>
                    <th className="px-5 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {awaitingPayments.map(item => (
                    <tr key={item._id}>
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#252525]">
                          {item.customerName || '—'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {item.customerEmail || '—'}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {item.managerName || '—'}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {item.packageName || '—'}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {dateText(item.eventDate)}
                      </td>
                      <td className="px-5 py-4 font-semibold text-[#252525]">
                        {money(item.totalAmount || 0)}
                      </td>
                      <td className="px-5 py-4">
                        <span className="rounded-full bg-yellow-50 px-2.5 py-1 text-xs font-semibold text-yellow-700">
                          Awaiting Payment
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="transaction-details-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6"
            onClick={event => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-orange-600">
                  Payment Record
                </p>
                <h2
                  id="transaction-details-title"
                  className="mt-1 text-xl font-bold text-[#252525]"
                >
                  Transaction Details
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg px-3 py-1 text-xl text-gray-500 hover:bg-gray-100"
                aria-label="Close transaction details"
              >
                ×
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {[
                [
                  'Transaction ID',
                  selected.transactionId || selected.paymentIntentId,
                ],
                ['Booking ID', selected.bookingId],
                ['Customer', selected.customerName],
                ['Customer Email', selected.customerEmail],
                [
                  'Manager',
                  selected.managerName ||
                    selected.manager?.name ||
                    selected.managerId,
                ],
                ['Package', selected.packageName],
                ['Amount', money(selected.amount)],
                ['Payment Method', selected.method],
                ['Payment Status', selected.status],
                [
                  'Payment Date',
                  dateText(selected.paidAt || selected.createdAt),
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex flex-col justify-between gap-1 border-b border-gray-100 pb-3 sm:flex-row sm:gap-4"
                >
                  <span className="text-sm text-gray-500">{label}</span>
                  <span className="break-all text-sm font-semibold text-[#252525] sm:text-right">
                    {value || '—'}
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSelected(null)}
              className="primary-button mt-6 w-full"
            >
              Close Details
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
