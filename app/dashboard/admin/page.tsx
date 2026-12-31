'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';

type UserItem = {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  image?: string;
  role: 'admin' | 'manager' | 'customer';
  isActive?: boolean;
  createdAt?: string;
};

type Pagination = {
  totalUsers: number;
  currentPage: number;
  totalPages: number;
  limit: number;
};

type AnalyticsSummary = {
  totalCustomers: number;
  totalManagers: number;
  totalPackages: number;
  totalBookings: number;
  totalCompletedEvents: number;
  totalRevenue: number;
  totalPaidTransactions: number;
  awaitingPayment: number;
};

type MonthlyRevenue = {
  _id: {
    year: number;
    month: number;
  };
  revenue: number;
  transactions: number;
};

type BookingStatus = {
  _id: string | null;
  count: number;
};

type PopularPackage = {
  _id: string;
  packageName?: string;
  totalBookings: number;
  totalGuests: number;
};

type ManagerBookingStat = {
  _id: string;
  totalBookings: number;
  completedEvents: number;
  manager?: {
    name?: string;
    email?: string;
  };
};

type AdminAnalytics = {
  summary: AnalyticsSummary;
  monthlyRevenue: MonthlyRevenue[];
  bookingStatusDistribution: BookingStatus[];
  popularPackages: PopularPackage[];
  managerBookingStats: ManagerBookingStat[];
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const formatMoney = (amount: number) =>
  `৳${Number(amount || 0).toLocaleString('en-BD')}`;

const formatMonth = (year: number, month: number) =>
  new Date(year, month - 1).toLocaleDateString('en-US', {
    month: 'short',
    year: '2-digit',
  });

const formatStatus = (status: string | null) => {
  if (!status) return 'Unknown';

  return status
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, character => character.toUpperCase());
};

export default function AdminDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [users, setUsers] = useState<UserItem[]>([]);
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);

  const [totalCustomers, setTotalCustomers] = useState(0);
  const [totalManagers, setTotalManagers] = useState(0);
  const [totalAdmins, setTotalAdmins] = useState(0);

  const [pagination, setPagination] = useState<Pagination>({
    totalUsers: 0,
    currentPage: 1,
    totalPages: 1,
    limit: 10,
  });

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);
  const [actionId, setActionId] = useState('');
  const [error, setError] = useState('');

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

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const headers = await getHeaders();

      const [
        analyticsResponse,
        customerResponse,
        managerResponse,
        adminResponse,
      ] = await Promise.all([
        fetch(`${API_URL}/api/admin/analytics`, {
          headers,
          cache: 'no-store',
        }),
        fetch(`${API_URL}/api/admin/users?role=customer&limit=1`, {
          headers,
          cache: 'no-store',
        }),
        fetch(`${API_URL}/api/admin/users?role=manager&limit=1`, {
          headers,
          cache: 'no-store',
        }),
        fetch(`${API_URL}/api/admin/users?role=admin&limit=1`, {
          headers,
          cache: 'no-store',
        }),
      ]);

      const [analyticsResult, customerResult, managerResult, adminResult] =
        await Promise.all([
          analyticsResponse.json(),
          customerResponse.json(),
          managerResponse.json(),
          adminResponse.json(),
        ]);

      if (
        !analyticsResponse.ok ||
        !analyticsResult.success ||
        !customerResponse.ok ||
        !managerResponse.ok ||
        !adminResponse.ok
      ) {
        throw new Error(
          analyticsResult.message || 'Failed to load Admin Dashboard data.',
        );
      }

      setAnalytics(analyticsResult.data);

      setTotalCustomers(customerResult.pagination?.totalUsers || 0);
      setTotalManagers(managerResult.pagination?.totalUsers || 0);
      setTotalAdmins(adminResult.pagination?.totalUsers || 0);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to load dashboard data.';

      setError(message);
    } finally {
      setLoading(false);
    }
  }, [getHeaders]);

  const fetchUsers = useCallback(async () => {
    try {
      setUsersLoading(true);

      const headers = await getHeaders();

      const params = new URLSearchParams({
        page: String(page),
        limit: '10',
      });

      if (search.trim()) params.set('search', search.trim());
      if (roleFilter !== 'all') params.set('role', roleFilter);

      const response = await fetch(
        `${API_URL}/api/admin/users?${params.toString()}`,
        {
          headers,
          cache: 'no-store',
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load users.');
      }

      setUsers(Array.isArray(result.data) ? result.data : []);
      setPagination(result.pagination);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load users.');
      setUsers([]);
    } finally {
      setUsersLoading(false);
    }
  }, [getHeaders, page, search, roleFilter]);

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace('/login');
      return;
    }

    const role = (session.user as typeof session.user & { role?: string }).role;

    if (role !== 'admin') {
      if (role === 'manager') {
        router.replace('/dashboard/manager');
      } else {
        router.replace('/dashboard/customer');
      }
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || !session) return;

    const role = (session.user as typeof session.user & { role?: string }).role;

    if (role !== 'admin') return;

    const timer = window.setTimeout(() => {
      void fetchDashboard();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPending, session, fetchDashboard]);

  useEffect(() => {
    if (isPending || !session) return;

    const role = (session.user as typeof session.user & { role?: string }).role;

    if (role !== 'admin') return;

    const timer = window.setTimeout(() => {
      void fetchUsers();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPending, session, fetchUsers]);

  const handleRoleChange = async (user: UserItem, newRole: string) => {
    const userId = user._id || user.id;

    if (!userId || newRole === user.role) return;

    try {
      setActionId(userId);

      const headers = await getHeaders();

      const response = await fetch(
        `${API_URL}/api/admin/users/${userId}/role`,
        {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ role: newRole }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to update user role.');
      }

      toast.success(`User role changed to ${newRole} successfully.`);

      await fetchUsers();
      await fetchDashboard();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Role update failed.');
    } finally {
      setActionId('');
    }
  };

  const handleManagerStatus = async (user: UserItem) => {
    const userId = user._id || user.id;

    if (!userId) {
      toast.error('User ID not found.');
      return;
    }

    const nextStatus = user.isActive === false;

    try {
      setActionId(userId);

      const headers = await getHeaders();

      const response = await fetch(
        `${API_URL}/api/admin/users/${userId}/status`,
        {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ isActive: nextStatus }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to update manager status.');
      }

      toast.success(
        nextStatus
          ? 'Manager account activated successfully.'
          : 'Manager account deactivated successfully.',
      );

      await fetchUsers();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Manager status update failed.',
      );
    } finally {
      setActionId('');
    }
  };

  const summary = analytics?.summary;

  const bookingStatuses = analytics?.bookingStatusDistribution || [];
  const monthlyRevenue = analytics?.monthlyRevenue || [];
  const popularPackages = analytics?.popularPackages || [];
  const managerBookingStats = analytics?.managerBookingStats || [];

  const pendingBookings =
    bookingStatuses.find(item => item._id === 'pending')?.count || 0;

  const maxMonthlyRevenue = Math.max(
    1,
    ...monthlyRevenue.map(item => Number(item.revenue || 0)),
  );

  const maxBookingCount = Math.max(
    1,
    ...bookingStatuses.map(item => Number(item.count || 0)),
  );

  const maxPopularBookings = Math.max(
    1,
    ...popularPackages.map(item => Number(item.totalBookings || 0)),
  );

  const stats = [
    {
      label: 'Registered Customers',
      value: summary?.totalCustomers ?? totalCustomers,
      icon: '🧑',
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Catering Managers',
      value: summary?.totalManagers ?? totalManagers,
      icon: '👨‍🍳',
      color: 'bg-orange-50 text-orange-600',
    },
    {
      label: 'Total Packages',
      value: summary?.totalPackages ?? 0,
      icon: '📦',
      color: 'bg-purple-50 text-purple-600',
    },
    {
      label: 'Total Bookings',
      value: summary?.totalBookings ?? 0,
      icon: '📅',
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Completed Events',
      value: summary?.totalCompletedEvents ?? 0,
      icon: '✅',
      color: 'bg-green-50 text-green-600',
    },
    {
      label: 'Revenue Received',
      value: formatMoney(summary?.totalRevenue ?? 0),
      icon: '💰',
      color: 'bg-orange-50 text-orange-600',
    },
  ];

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

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#FFF9F3]">
      <div className="container-shell py-6 sm:py-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-medium text-orange-600">
              Administration Panel
            </p>
            <h1 className="text-2xl font-bold text-[#252525] sm:text-3xl">
              Admin Dashboard
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Manage CaterPro users, managers, packages and bookings.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              void fetchDashboard();
              void fetchUsers();
              toast.info('Refreshing dashboard data...');
            }}
            disabled={loading || usersLoading}
            className="secondary-button w-full sm:w-auto"
          >
            ↻ Refresh Dashboard
          </button>
        </div>

        <div className="grid min-w-0 gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="h-fit rounded-2xl border border-[#F1E8DF] bg-white p-4">
            <div className="mb-5 border-b border-gray-100 px-3 pb-4">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                Workspace
              </p>
              <h2 className="mt-1 font-bold text-[#252525]">Admin Menu</h2>
            </div>

            <nav className="grid grid-cols-2 gap-2 lg:grid-cols-1">
              <Link
                href="/dashboard/admin"
                className="rounded-xl bg-orange-50 px-3 py-3 text-xs font-semibold text-orange-600 sm:text-sm"
              >
                🏠 Overview
              </Link>

              <a
                href="#user-management"
                className="rounded-xl px-3 py-3 text-xs text-gray-600 transition hover:bg-orange-50 hover:text-orange-600 sm:text-sm"
              >
                👥 User Management
              </a>

              <Link
                href="/dashboard/admin/categories"
                className="rounded-xl px-3 py-3 text-xs text-gray-600 transition hover:bg-orange-50 hover:text-orange-600 sm:text-sm"
              >
                🗂️ Category Management
              </Link>

              <a
                href="#user-management"
                className="rounded-xl px-3 py-3 text-xs text-gray-600 transition hover:bg-orange-50 hover:text-orange-600 sm:text-sm"
              >
                👨‍🍳 Manager Approval
              </a>

              <Link
                href="/dashboard/admin/packages"
                className="rounded-xl px-3 py-3 text-xs text-gray-600 transition hover:bg-orange-50 hover:text-orange-600 sm:text-sm"
              >
                📦 Package Management
              </Link>

              <Link
                href="/dashboard/admin/bookings"
                className="rounded-xl px-3 py-3 text-xs text-gray-600 transition hover:bg-orange-50 hover:text-orange-600 sm:text-sm"
              >
                📅 Booking Management
              </Link>

              <Link
                href="/dashboard/admin/transactions"
                className="rounded-xl px-3 py-3 text-xs text-gray-600 transition hover:bg-orange-50 hover:text-orange-600 sm:text-sm"
              >
                💳 Payment Overview
              </Link>
            </nav>

            <div className="mt-5 rounded-xl bg-[#FFF4E8] p-4">
              <p className="text-sm font-semibold text-[#252525]">
                Admin Support
              </p>
              <p className="mt-1 text-xs leading-5 text-gray-500">
                Contact CaterPro support if you need assistance.
              </p>
              <Link
                href="/contact"
                className="mt-3 inline-block text-sm font-semibold text-orange-600 hover:underline"
              >
                Contact Support →
              </Link>
            </div>
          </aside>

          <section className="min-w-0 space-y-5 sm:space-y-6">
            <div className="rounded-2xl bg-[#252525] p-5 text-white sm:p-8">
              <p className="text-sm text-orange-300">Welcome back, Admin!</p>
              <h2 className="mt-2 break-words text-xl font-bold sm:text-2xl">
                {session.user.name}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-gray-300">
                Monitor platform activity, manage user accounts and keep
                CaterPro operations running smoothly.
              </p>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                <p className="text-sm text-red-700">{error}</p>
                <button
                  type="button"
                  onClick={() => void fetchDashboard()}
                  className="mt-3 text-sm font-semibold text-red-700 underline"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Required Admin Statistics */}
            <div>
              <div className="mb-4">
                <h2 className="text-lg font-bold text-[#252525]">
                  Platform Overview
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Live statistics generated from platform data.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
                {stats.map(stat => (
                  <div
                    key={stat.label}
                    className="min-w-0 rounded-2xl border border-[#F1E8DF] bg-white p-3 sm:p-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs leading-5 text-gray-500 sm:text-sm">
                        {stat.label}
                      </p>
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-base sm:h-10 sm:w-10 ${stat.color}`}
                      >
                        {stat.icon}
                      </span>
                    </div>
                    <p className="mt-3 break-words text-xl font-bold text-[#252525] sm:mt-4 sm:text-2xl">
                      {loading ? '—' : stat.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Additional Payment Statistics */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#F1E8DF] bg-white p-5">
                <p className="text-sm text-gray-500">Successful Transactions</p>
                <p className="mt-2 text-3xl font-bold text-green-600">
                  {loading ? '—' : (summary?.totalPaidTransactions ?? 0)}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Verified paid transactions
                </p>
              </div>

              <div className="rounded-2xl border border-[#F1E8DF] bg-white p-5">
                <p className="text-sm text-gray-500">
                  Completed Events Awaiting Payment
                </p>
                <p className="mt-2 text-3xl font-bold text-orange-600">
                  {loading ? '—' : (summary?.awaitingPayment ?? 0)}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Completed bookings with unpaid or failed payments
                </p>
              </div>
            </div>

            {/* Monthly Revenue Chart */}
            <div className="rounded-2xl border border-[#F1E8DF] bg-white p-4 sm:p-6">
              <div className="mb-5">
                <h2 className="font-bold text-[#252525]">Monthly Revenue</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Revenue from successful payments over the last six months.
                </p>
              </div>

              {loading ? (
                <div className="h-48 animate-pulse rounded-xl bg-gray-100" />
              ) : monthlyRevenue.length === 0 ? (
                <div className="py-10 text-center text-sm text-gray-500">
                  No monthly revenue data available yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {monthlyRevenue.map(item => (
                    <div
                      key={`${item._id.year}-${item._id.month}`}
                      className="grid grid-cols-[65px_minmax(0,1fr)_90px] items-center gap-3"
                    >
                      <span className="text-xs font-medium text-gray-500">
                        {formatMonth(item._id.year, item._id.month)}
                      </span>

                      <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full bg-orange-500 transition-all"
                          style={{
                            width: `${Math.max(
                              2,
                              (Number(item.revenue || 0) / maxMonthlyRevenue) *
                                100,
                            )}%`,
                          }}
                        />
                      </div>

                      <span className="text-right text-xs font-semibold text-[#252525]">
                        {formatMoney(item.revenue)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Booking Status Distribution */}
            <div className="rounded-2xl border border-[#F1E8DF] bg-white p-4 sm:p-6">
              <div className="mb-5">
                <h2 className="font-bold text-[#252525]">
                  Booking Status Distribution
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Current booking counts grouped by status.
                </p>
              </div>

              {loading ? (
                <div className="h-32 animate-pulse rounded-xl bg-gray-100" />
              ) : bookingStatuses.length === 0 ? (
                <p className="py-8 text-center text-sm text-gray-500">
                  No booking status data available.
                </p>
              ) : (
                <div className="space-y-4">
                  {bookingStatuses.map(item => (
                    <div key={item._id || 'unknown'}>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <span className="text-sm font-medium text-gray-600">
                          {formatStatus(item._id)}
                        </span>
                        <span className="text-sm font-bold text-[#252525]">
                          {item.count}
                        </span>
                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full bg-orange-500"
                          style={{
                            width: `${Math.max(
                              2,
                              (item.count / maxBookingCount) * 100,
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Popular Packages */}
            <div className="rounded-2xl border border-[#F1E8DF] bg-white p-4 sm:p-6">
              <div className="mb-5">
                <h2 className="font-bold text-[#252525]">
                  Popular Catering Packages
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Packages ranked by total booking count.
                </p>
              </div>

              {loading ? (
                <div className="h-32 animate-pulse rounded-xl bg-gray-100" />
              ) : popularPackages.length === 0 ? (
                <p className="py-8 text-center text-sm text-gray-500">
                  No package booking data available.
                </p>
              ) : (
                <div className="space-y-4">
                  {popularPackages.map((item, index) => (
                    <div
                      key={item._id || item.packageName || index}
                      className="flex items-center gap-3"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-sm font-bold text-orange-600">
                        {index + 1}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap justify-between gap-2">
                          <p className="break-words text-sm font-semibold text-[#252525]">
                            {item.packageName || 'Unnamed Package'}
                          </p>
                          <span className="text-xs font-semibold text-gray-500">
                            {item.totalBookings} bookings
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                          <div
                            className="h-full rounded-full bg-orange-500"
                            style={{
                              width: `${Math.max(
                                2,
                                (item.totalBookings / maxPopularBookings) * 100,
                              )}%`,
                            }}
                          />
                        </div>

                        <p className="mt-1 text-xs text-gray-400">
                          {item.totalGuests} total guests
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Manager Booking Statistics */}
            <div className="overflow-hidden rounded-2xl border border-[#F1E8DF] bg-white">
              <div className="border-b border-gray-100 p-4 sm:p-5">
                <h2 className="font-bold text-[#252525]">
                  Manager Booking Analytics
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Booking and completed event statistics by manager.
                </p>
              </div>

              {loading ? (
                <div className="space-y-3 p-5">
                  {[1, 2, 3].map(item => (
                    <div
                      key={item}
                      className="h-14 animate-pulse rounded-xl bg-gray-100"
                    />
                  ))}
                </div>
              ) : managerBookingStats.length === 0 ? (
                <p className="px-5 py-10 text-center text-sm text-gray-500">
                  No manager booking data available.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[480px] text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                      <tr>
                        <th className="px-5 py-4 font-semibold">Manager</th>
                        <th className="px-5 py-4 font-semibold">
                          Total Bookings
                        </th>
                        <th className="px-5 py-4 font-semibold">
                          Completed Events
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {managerBookingStats.map((item, index) => (
                        <tr key={item._id || index}>
                          <td className="px-5 py-4">
                            <p className="font-semibold text-[#252525]">
                              {item.manager?.name || 'Unknown Manager'}
                            </p>
                            <p className="mt-1 text-xs text-gray-400">
                              {item.manager?.email || ''}
                            </p>
                          </td>
                          <td className="px-5 py-4 font-medium text-gray-600">
                            {item.totalBookings}
                          </td>
                          <td className="px-5 py-4 font-medium text-green-600">
                            {item.completedEvents}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* User Management */}
            <div
              id="user-management"
              className="overflow-hidden rounded-2xl border border-[#F1E8DF] bg-white"
            >
              <div className="border-b border-gray-100 p-4 sm:p-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-lg font-bold text-[#252525]">
                      User Management
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Search users, manage roles and approve manager accounts.
                    </p>
                  </div>

                  <span className="w-fit rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                    {pagination.totalUsers} Users
                  </span>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
                  <input
                    type="search"
                    value={search}
                    onChange={event => {
                      setSearch(event.target.value);
                      setPage(1);
                    }}
                    placeholder="Search by name or email..."
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                  />

                  <select
                    value={roleFilter}
                    onChange={event => {
                      setRoleFilter(event.target.value);
                      setPage(1);
                    }}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-400"
                  >
                    <option value="all">All Roles</option>
                    <option value="customer">Customers</option>
                    <option value="manager">Managers</option>
                    <option value="admin">Admins</option>
                  </select>
                </div>
              </div>

              {usersLoading ? (
                <div className="space-y-3 p-5">
                  {[1, 2, 3, 4].map(item => (
                    <div
                      key={item}
                      className="h-16 animate-pulse rounded-xl bg-gray-100"
                    />
                  ))}
                </div>
              ) : users.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <p className="text-3xl">👥</p>
                  <h3 className="mt-3 font-semibold text-[#252525]">
                    No Users Found
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Try changing your search or role filter.
                  </p>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-gray-100">
                    {users.map(user => {
                      const userId = user._id || user.id || user.email;

                      return (
                        <div
                          key={userId}
                          className="flex min-w-0 flex-col gap-4 p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            {user.image ? (
                              <img
                                src={user.image}
                                alt=""
                                className="h-11 w-11 shrink-0 rounded-full object-cover"
                              />
                            ) : (
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-700">
                                {user.name?.charAt(0)?.toUpperCase() || 'U'}
                              </div>
                            )}

                            <div className="min-w-0">
                              <h3 className="break-words font-semibold text-[#252525]">
                                {user.name}
                              </h3>
                              <p className="break-all text-xs text-gray-500 sm:text-sm">
                                {user.email}
                              </p>
                              <span
                                className={`mt-1 inline-block rounded-full px-2.5 py-1 text-xs font-medium ${
                                  user.role === 'admin'
                                    ? 'bg-purple-50 text-purple-700'
                                    : user.role === 'manager'
                                      ? 'bg-orange-50 text-orange-700'
                                      : 'bg-blue-50 text-blue-700'
                                }`}
                              >
                                {user.role}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                            <select
                              value={user.role}
                              disabled={
                                actionId === userId ||
                                userId === session.user.id
                              }
                              onChange={event =>
                                void handleRoleChange(user, event.target.value)
                              }
                              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm disabled:opacity-50"
                              aria-label={`Change role for ${user.name}`}
                            >
                              <option value="customer">Customer</option>
                              <option value="manager">Manager</option>
                              <option value="admin">Admin</option>
                            </select>

                            {user.role === 'manager' && (
                              <button
                                type="button"
                                disabled={actionId === userId}
                                onClick={() => void handleManagerStatus(user)}
                                className={`rounded-lg px-4 py-2 text-sm font-semibold transition disabled:opacity-50 ${
                                  user.isActive === false
                                    ? 'bg-green-50 text-green-700 hover:bg-green-100'
                                    : 'bg-red-50 text-red-700 hover:bg-red-100'
                                }`}
                              >
                                {actionId === userId
                                  ? 'Updating...'
                                  : user.isActive === false
                                    ? 'Activate'
                                    : 'Deactivate'}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-col justify-between gap-3 border-t border-gray-100 p-4 sm:flex-row sm:items-center">
                    <p className="text-xs text-gray-500 sm:text-sm">
                      Page {pagination.currentPage} of{' '}
                      {Math.max(1, pagination.totalPages)}
                    </p>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={page <= 1 || usersLoading}
                        onClick={() => setPage(current => current - 1)}
                        className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 disabled:opacity-40"
                      >
                        Previous
                      </button>

                      <button
                        type="button"
                        disabled={page >= pagination.totalPages || usersLoading}
                        onClick={() => setPage(current => current + 1)}
                        className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 disabled:opacity-40"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Quick Management Links */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#F1E8DF] bg-white p-5">
                <h3 className="font-bold text-[#252525]">Platform Packages</h3>
                <p className="mt-2 text-3xl font-bold text-orange-600">
                  {loading ? '—' : (summary?.totalPackages ?? 0)}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Total catering packages
                </p>
                <Link
                  href="/dashboard/admin/packages"
                  className="mt-4 inline-block text-sm font-semibold text-orange-600 hover:underline"
                >
                  Manage Packages →
                </Link>
              </div>

              <div className="rounded-2xl border border-[#F1E8DF] bg-white p-5">
                <h3 className="font-bold text-[#252525]">Booking Activity</h3>
                <p className="mt-2 text-3xl font-bold text-orange-600">
                  {loading ? '—' : (summary?.totalBookings ?? 0)}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  {loading
                    ? 'Loading...'
                    : `${pendingBookings} pending requests`}
                </p>
                <Link
                  href="/dashboard/admin/bookings"
                  className="mt-4 inline-block text-sm font-semibold text-orange-600 hover:underline"
                >
                  View Bookings →
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
