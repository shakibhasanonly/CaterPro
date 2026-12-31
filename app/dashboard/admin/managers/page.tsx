'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface Manager {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  image?: string;
  role: string;
  isActive?: boolean;
  createdAt?: string;
}

interface Package {
  _id: string;
  name: string;
  category?: string;
  pricePerPerson?: number;
  isActive?: boolean;
  managerId?: string;
}

interface Booking {
  _id: string;
  packageName?: string;
  customerName?: string;
  customerEmail?: string;
  eventDate?: string;
  eventLocation?: string;
  guestCount?: number;
  totalAmount?: number;
  bookingStatus?: string;
  eventStatus?: string;
  paymentStatus?: string;
  managerId?: string;
}

export default function AdminManagersPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [managers, setManagers] = useState<Manager[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [search, setSearch] = useState('');
  const [selectedManager, setSelectedManager] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const getId = (manager: Manager) => manager._id || manager.id || '';

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error('Authentication token not found');
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [managerResponse, packageResponse, bookingResponse] =
        await Promise.all([
          fetch(`${API_URL}/api/admin/users?role=manager&limit=50`, {
            headers,
          }),
          fetch(`${API_URL}/api/manager/packages`, { headers }),
          fetch(`${API_URL}/api/bookings`, { headers }),
        ]);

      const managerResult = await managerResponse.json();
      const packageResult = await packageResponse.json();
      const bookingResult = await bookingResponse.json();

      if (!managerResponse.ok || !managerResult.success) {
        throw new Error(managerResult.message || 'Failed to load managers');
      }

      if (!packageResponse.ok || !packageResult.success) {
        throw new Error(packageResult.message || 'Failed to load packages');
      }

      if (!bookingResponse.ok || !bookingResult.success) {
        throw new Error(bookingResult.message || 'Failed to load bookings');
      }

      setManagers(managerResult.data || []);
      setPackages(packageResult.data || []);
      setBookings(bookingResult.data || []);
    } catch (error) {
      console.error('Manager management error:', error);
      toast.error(
        error instanceof Error ? error.message : 'Failed to load manager data',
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

    const role = (session.user as { role?: string }).role;

    if (role !== 'admin') {
      router.replace(
        role === 'manager' ? '/dashboard/manager' : '/dashboard/customer',
      );
      return;
    }

    const timer = window.setTimeout(() => {
      void fetchData();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [session, isPending, router, fetchData]);

  const filteredManagers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return managers;

    return managers.filter(
      manager =>
        manager.name?.toLowerCase().includes(query) ||
        manager.email?.toLowerCase().includes(query),
    );
  }, [managers, search]);

  const activeManagers = managers.filter(manager => manager.isActive !== false);

  const inactiveManagers = managers.filter(
    manager => manager.isActive === false,
  );

  const totalPackages = packages.length;
  const totalBookings = bookings.length;

  const paidBookingAmount = bookings
    .filter(booking => booking.paymentStatus === 'paid')
    .reduce((total, booking) => total + (booking.totalAmount || 0), 0);

  const changeManagerStatus = async (manager: Manager) => {
    const managerId = getId(manager);

    if (!managerId) {
      toast.error('Manager ID not found');
      return;
    }

    const nextStatus = manager.isActive === false;

    const confirmed = window.confirm(
      `Are you sure you want to ${nextStatus ? 'activate' : 'deactivate'} ${manager.name}'s account?`,
    );

    if (!confirmed) return;

    try {
      setUpdatingId(managerId);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error('Authentication token not found');
        return;
      }

      const response = await fetch(
        `${API_URL}/api/admin/users/${managerId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isActive: nextStatus }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to update manager status');
      }

      setManagers(previous =>
        previous.map(item =>
          getId(item) === managerId ? { ...item, isActive: nextStatus } : item,
        ),
      );

      toast.success(result.message || 'Manager status updated');
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Status update failed',
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date?: string) => {
    if (!date) return 'Not available';

    const parsed = new Date(date);

    return Number.isNaN(parsed.getTime())
      ? 'Not available'
      : parsed.toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        });
  };

  const formatMoney = (amount?: number) =>
    `৳${(amount || 0).toLocaleString('en-BD')}`;

  if (isPending || loading) {
    return (
      <main className="min-h-screen bg-[#FFF9F3] p-6">
        <div className="mx-auto max-w-7xl animate-pulse space-y-5">
          <div className="h-10 w-64 rounded-lg bg-gray-200" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map(item => (
              <div key={item} className="h-28 rounded-2xl bg-gray-200" />
            ))}
          </div>
          <div className="h-72 rounded-2xl bg-gray-200" />
        </div>
      </main>
    );
  }

  if (!session || (session.user as { role?: string }).role !== 'admin') {
    return null;
  }

  return (
    <main className="min-h-screen bg-[#FFF9F3] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-[#F28C28]">
              Administrator Workspace
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#252525]">
              Manager Management
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Manage manager accounts and monitor their packages and bookings.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchData}
              className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-[#F28C28] hover:text-[#F28C28]"
            >
              Refresh Data
            </button>

            <Link
              href="/dashboard/admin"
              className="rounded-xl bg-[#252525] px-5 py-3 text-sm font-semibold text-white transition hover:bg-black"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: 'Total Managers',
              value: managers.length,
              icon: '👥',
            },
            {
              label: 'Active Managers',
              value: activeManagers.length,
              icon: '✓',
            },
            {
              label: 'Inactive Managers',
              value: inactiveManagers.length,
              icon: '⏸',
            },
            {
              label: 'Total Packages',
              value: totalPackages,
              icon: '📦',
            },
          ].map(item => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#F0E7DD] bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  {item.label}
                </p>
                <span className="text-xl">{item.icon}</span>
              </div>
              <p className="mt-3 text-3xl font-bold text-[#252525]">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {/* Overview */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#F0E7DD] bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Bookings</p>
            <p className="mt-2 text-2xl font-bold text-[#252525]">
              {totalBookings}
            </p>
          </div>

          <div className="rounded-2xl border border-[#F0E7DD] bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Paid Booking Amount</p>
            <p className="mt-2 text-2xl font-bold text-[#252525]">
              {formatMoney(paidBookingAmount)}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Total amount from paid bookings across the platform
            </p>
          </div>
        </div>

        {/* Manager List */}
        <section className="overflow-hidden rounded-2xl border border-[#F0E7DD] bg-white shadow-sm">
          <div className="border-b border-gray-100 p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold text-[#252525]">
                  All Managers
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Search managers and manage account status.
                </p>
              </div>

              <div className="w-full sm:max-w-xs">
                <input
                  type="search"
                  value={search}
                  onChange={event => setSearch(event.target.value)}
                  placeholder="Search name or email..."
                  className="w-full rounded-xl border border-gray-200 bg-[#FAFCFE] px-4 py-3 text-sm outline-none transition focus:border-[#F28C28]"
                />
              </div>
            </div>
          </div>

          {filteredManagers.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <div className="text-4xl">👥</div>
              <h3 className="mt-4 font-semibold text-[#252525]">
                No managers found
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                {search
                  ? 'Try another name or email.'
                  : 'No manager accounts are available yet.'}
              </p>
              {!search && (
                <Link
                  href="/dashboard/admin"
                  className="mt-5 inline-block rounded-lg bg-[#F28C28] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#DB7414]"
                >
                  Go to User Management
                </Link>
              )}
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredManagers.map(manager => {
                const managerId = getId(manager);

                const managerPackages = packages.filter(
                  item => String(item.managerId) === managerId,
                );

                const managerBookings = bookings.filter(
                  item => String(item.managerId) === managerId,
                );

                const isExpanded = selectedManager === managerId;
                const isActive = manager.isActive !== false;

                return (
                  <div key={managerId || manager.email}>
                    <div className="flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex min-w-0 items-center gap-4">
                        {manager.image ? (
                          <img
                            src={manager.image}
                            alt={manager.name}
                            className="h-14 w-14 rounded-full border border-gray-100 object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#FFF4E8] text-xl font-bold text-[#C47B32]">
                            {manager.name?.charAt(0)?.toUpperCase() || 'M'}
                          </div>
                        )}

                        <div className="min-w-0">
                          <h3 className="truncate font-bold text-[#252525]">
                            {manager.name}
                          </h3>
                          <p className="truncate text-sm text-gray-500">
                            {manager.email}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            Joined {formatDate(manager.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:min-w-[390px]">
                        <div className="rounded-xl bg-[#FAFCFE] p-3 text-center">
                          <p className="text-xs text-gray-500">Packages</p>
                          <p className="mt-1 font-bold text-[#252525]">
                            {managerPackages.length}
                          </p>
                        </div>

                        <div className="rounded-xl bg-[#FAFCFE] p-3 text-center">
                          <p className="text-xs text-gray-500">Bookings</p>
                          <p className="mt-1 font-bold text-[#252525]">
                            {managerBookings.length}
                          </p>
                        </div>

                        <div className="col-span-2 flex items-center justify-center sm:col-span-1">
                          <span
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                              isActive
                                ? 'bg-green-50 text-green-700'
                                : 'bg-red-50 text-red-600'
                            }`}
                          >
                            {isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() =>
                            setSelectedManager(isExpanded ? null : managerId)
                          }
                          className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-[#F28C28] hover:text-[#F28C28]"
                        >
                          {isExpanded ? 'Hide Details' : 'View Details'}
                        </button>

                        <button
                          disabled={updatingId === managerId}
                          onClick={() => changeManagerStatus(manager)}
                          className={`rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            isActive
                              ? 'bg-red-500 hover:bg-red-600'
                              : 'bg-green-600 hover:bg-green-700'
                          }`}
                        >
                          {updatingId === managerId
                            ? 'Updating...'
                            : isActive
                              ? 'Deactivate'
                              : 'Activate'}
                        </button>
                      </div>
                    </div>

                    {/* Expanded Manager Details */}
                    {isExpanded && (
                      <div className="space-y-6 border-t border-gray-100 bg-[#FAFCFE] p-5 sm:p-6">
                        <div>
                          <h4 className="mb-3 font-bold text-[#252525]">
                            Manager Packages ({managerPackages.length})
                          </h4>

                          {managerPackages.length === 0 ? (
                            <p className="rounded-xl bg-white p-4 text-sm text-gray-500">
                              This manager has not created any packages.
                            </p>
                          ) : (
                            <div className="grid gap-3 md:grid-cols-2">
                              {managerPackages.map(item => (
                                <div
                                  key={item._id}
                                  className="rounded-xl border border-gray-100 bg-white p-4"
                                >
                                  <div className="flex items-start justify-between gap-3">
                                    <div>
                                      <p className="font-semibold text-[#252525]">
                                        {item.name}
                                      </p>
                                      <p className="mt-1 text-xs text-gray-500">
                                        {item.category || 'Uncategorized'}
                                      </p>
                                    </div>

                                    <span
                                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                        item.isActive === false
                                          ? 'bg-gray-100 text-gray-600'
                                          : 'bg-green-50 text-green-700'
                                      }`}
                                    >
                                      {item.isActive === false
                                        ? 'Archived'
                                        : 'Active'}
                                    </span>
                                  </div>

                                  <p className="mt-3 font-bold text-[#C47B32]">
                                    {formatMoney(item.pricePerPerson)}
                                    <span className="text-xs font-normal text-gray-500">
                                      {' '}
                                      / person
                                    </span>
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div>
                          <h4 className="mb-3 font-bold text-[#252525]">
                            Manager Bookings ({managerBookings.length})
                          </h4>

                          {managerBookings.length === 0 ? (
                            <p className="rounded-xl bg-white p-4 text-sm text-gray-500">
                              No bookings are assigned to this manager.
                            </p>
                          ) : (
                            <div className="space-y-3">
                              {managerBookings.map(booking => (
                                <div
                                  key={booking._id}
                                  className="rounded-xl border border-gray-100 bg-white p-4"
                                >
                                  <div className="flex flex-col justify-between gap-3 sm:flex-row">
                                    <div>
                                      <p className="font-semibold text-[#252525]">
                                        {booking.packageName ||
                                          'Catering Booking'}
                                      </p>
                                      <p className="mt-1 text-sm text-gray-500">
                                        Customer:{' '}
                                        {booking.customerName || 'N/A'}
                                      </p>
                                      <p className="text-xs text-gray-400">
                                        {booking.customerEmail || ''}
                                      </p>
                                    </div>

                                    <div className="sm:text-right">
                                      <p className="font-bold text-[#C47B32]">
                                        {formatMoney(booking.totalAmount)}
                                      </p>
                                      <p className="mt-1 text-xs text-gray-500">
                                        {booking.bookingStatus || 'N/A'} ·{' '}
                                        {booking.paymentStatus || 'N/A'}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="mt-4 grid gap-2 border-t border-gray-100 pt-3 text-xs text-gray-500 sm:grid-cols-3">
                                    <p>
                                      Event: {formatDate(booking.eventDate)}
                                    </p>
                                    <p>
                                      Location: {booking.eventLocation || 'N/A'}
                                    </p>
                                    <p>Guests: {booking.guestCount || 0}</p>
                                    <p>
                                      Event Status:{' '}
                                      {booking.eventStatus || 'N/A'}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <div className="text-center text-xs text-gray-400">
          CaterPro Administrator Workspace
        </div>
      </div>
    </main>
  );
}
