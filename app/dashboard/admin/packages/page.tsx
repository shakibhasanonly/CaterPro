'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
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
  managerId?: string;
  createdAt?: string;
}

interface MenuItemForm {
  name: string;
  description: string;
  category: string;
  image: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const emptyMenuItem = (): MenuItemForm => ({
  name: '',
  description: '',
  category: '',
  image: '',
});

export default function AdminPackagesPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    description: '',
    category: '',
    image: '',
    pricePerPerson: '',
    minGuests: '',
    additionalInfo: '',
  });

  const [menuItems, setMenuItems] = useState<MenuItemForm[]>([emptyMenuItem()]);

  const getToken = async () => {
    const { data, error } = await authClient.token();

    if (error || !data?.token) {
      throw new Error('Authentication expired. Please login again.');
    }

    return data.token;
  };

  const fetchPackages = useCallback(async () => {
    try {
      setLoading(true);

      const token = await getToken();

      const response = await fetch(`${API_URL}/api/manager/packages`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to load packages.');
      }

      setPackages(Array.isArray(result.data) ? result.data : []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to load packages.',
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
      if (role === 'manager') {
        router.replace('/dashboard/manager');
      } else {
        router.replace('/dashboard/customer');
      }

      return;
    }

    const timer = window.setTimeout(() => {
      void fetchPackages();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPending, session, router, fetchPackages]);

  const categories = useMemo(
    () => [...new Set(packages.map(item => item.category).filter(Boolean))],
    [packages],
  );

  const filteredPackages = useMemo(() => {
    return packages.filter(item => {
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.description.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === 'all' || item.category === categoryFilter;

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && item.isActive !== false) ||
        (statusFilter === 'archived' && item.isActive === false);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [packages, search, categoryFilter, statusFilter]);

  const activeCount = packages.filter(item => item.isActive !== false).length;
  const archivedCount = packages.filter(item => item.isActive === false).length;

  const resetForm = () => {
    setEditingId(null);

    setForm({
      name: '',
      description: '',
      category: '',
      image: '',
      pricePerPerson: '',
      minGuests: '',
      additionalInfo: '',
    });

    setMenuItems([emptyMenuItem()]);
  };

  const handleEdit = (item: CateringPackage) => {
    setEditingId(item._id);

    setForm({
      name: item.name,
      description: item.description,
      category: item.category,
      image: item.image,
      pricePerPerson: String(item.pricePerPerson),
      minGuests: String(item.minGuests),
      additionalInfo: item.additionalInfo || '',
    });

    setMenuItems(
      item.menuItems?.length
        ? item.menuItems.map(menu =>
            typeof menu === 'string'
              ? {
                  name: menu,
                  description: '',
                  category: '',
                  image: '',
                }
              : {
                  name: menu.name || '',
                  description: menu.description || '',
                  category: menu.category || '',
                  image: menu.image || '',
                },
          )
        : [emptyMenuItem()],
    );

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateMenuItem = (
    index: number,
    field: keyof MenuItemForm,
    value: string,
  ) => {
    setMenuItems(current =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    );
  };

  const addMenuItem = () => {
    setMenuItems(current => [...current, emptyMenuItem()]);
  };

  const removeMenuItem = (index: number) => {
    setMenuItems(current => current.filter((_, i) => i !== index));
  };

  const handleUpdate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!editingId) return;

    try {
      setSaving(true);

      const price = Number(form.pricePerPerson);
      const minGuests = Number(form.minGuests);

      if (!form.name.trim() || !form.description.trim()) {
        throw new Error('Package name and description are required.');
      }

      if (!form.category.trim()) {
        throw new Error('Package category is required.');
      }

      if (!form.image.trim()) {
        throw new Error('Package image URL is required.');
      }

      if (!Number.isFinite(price) || price <= 0) {
        throw new Error('Enter a valid price per person.');
      }

      if (!Number.isInteger(minGuests) || minGuests <= 0) {
        throw new Error('Minimum guests must be a positive number.');
      }

      if (menuItems.length === 0) {
        throw new Error('Add at least one menu item.');
      }

      const normalizedMenuItems = menuItems.map((item, index) => {
        if (
          !item.name.trim() ||
          !item.description.trim() ||
          !item.category.trim()
        ) {
          throw new Error(
            `Menu item ${index + 1}: name, description and category are required.`,
          );
        }

        return {
          name: item.name.trim(),
          description: item.description.trim(),
          category: item.category.trim(),
          ...(item.image.trim() ? { image: item.image.trim() } : {}),
        };
      });

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/manager/packages/${editingId}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: form.name.trim(),
            description: form.description.trim(),
            category: form.category.trim(),
            image: form.image.trim(),
            pricePerPerson: price,
            minGuests,
            menuItems: normalizedMenuItems,
            additionalInfo: form.additionalInfo.trim(),
          }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to update package.');
      }

      toast.success('Package updated successfully!');
      resetForm();
      await fetchPackages();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to update package.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async (id: string) => {
    if (!window.confirm('Are you sure you want to archive this package?')) {
      return;
    }

    try {
      const token = await getToken();

      const response = await fetch(`${API_URL}/api/manager/packages/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to archive package.');
      }

      toast.success('Package archived successfully!');
      await fetchPackages();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to archive package.',
      );
    }
  };

  const handleRestore = async (id: string) => {
    if (!window.confirm('Are you sure you want to restore this package?')) {
      return;
    }

    try {
      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/manager/packages/${id}/restore`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to restore package.');
      }

      toast.success('Package restored successfully!');
      await fetchPackages();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to restore package.',
      );
    }
  };

  const handlePermanentDelete = async (id: string) => {
    if (
      !window.confirm(
        'Permanently delete this archived package? This action cannot be undone.',
      )
    ) {
      return;
    }

    try {
      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/manager/packages/${id}/permanent`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to delete package.');
      }

      toast.success('Package permanently deleted!');
      await fetchPackages();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to permanently delete package.',
      );
    }
  };

  if (isPending || loading) {
    return (
      <main className="container-shell py-20 text-center">
        <p className="text-gray-500">Loading package management...</p>
      </main>
    );
  }

  if (!session) return null;

  const role = (session.user as { role?: string }).role;

  if (role !== 'admin') return null;

  return (
    <main className="min-h-screen bg-[#FFF9F3]">
      <div className="container-shell py-8 md:py-12">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold text-[#F28C28]">
              ADMINISTRATOR WORKSPACE
            </p>

            <h1 className="text-3xl font-bold text-[#252525]">
              Package Management
            </h1>

            <p className="mt-2 text-gray-600">
              Monitor and manage catering packages across all managers.
            </p>
          </div>

          <Link
            href="/dashboard/admin"
            className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-center text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Back to Admin Dashboard
          </Link>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Packages</p>
            <h2 className="mt-2 text-3xl font-bold text-[#252525]">
              {packages.length}
            </h2>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Active Packages</p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {activeCount}
            </h2>
          </div>

          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Archived Packages</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-600">
              {archivedCount}
            </h2>
          </div>
        </div>

        {editingId && (
          <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-8">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#252525]">
                  Edit Package
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Update the selected catering package.
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Package Name *
                  </label>
                  <input
                    required
                    maxLength={100}
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#F28C28]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Category *
                  </label>
                  <input
                    required
                    value={form.category}
                    onChange={e =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#F28C28]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Description *
                </label>
                <textarea
                  required
                  rows={3}
                  maxLength={2000}
                  value={form.description}
                  onChange={e =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#F28C28]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Image URL *
                </label>
                <input
                  required
                  type="url"
                  value={form.image}
                  onChange={e => setForm({ ...form, image: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#F28C28]"
                />
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Price Per Person (৳) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.pricePerPerson}
                    onChange={e =>
                      setForm({ ...form, pricePerPerson: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#F28C28]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Minimum Guests *
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    step="1"
                    value={form.minGuests}
                    onChange={e =>
                      setForm({ ...form, minGuests: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#F28C28]"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-[#252525]">
                      Menu Items *
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Each menu item needs a name, description and category.
                      Image is optional.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={addMenuItem}
                    className="rounded-lg bg-orange-50 px-4 py-2 text-sm font-semibold text-[#DB7414] hover:bg-orange-100"
                  >
                    + Add Menu Item
                  </button>
                </div>

                {menuItems.map((item, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-gray-200 bg-gray-50 p-4"
                  >
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <h4 className="font-semibold text-gray-800">
                        Menu Item {index + 1}
                      </h4>

                      <button
                        type="button"
                        onClick={() => removeMenuItem(index)}
                        disabled={menuItems.length === 1}
                        className="text-sm font-semibold text-red-600 hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          Item Name *
                        </label>
                        <input
                          required
                          value={item.name}
                          onChange={e =>
                            updateMenuItem(index, 'name', e.target.value)
                          }
                          placeholder="Menu item name"
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 outline-none focus:border-[#F28C28]"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          Item Category *
                        </label>
                        <input
                          required
                          value={item.category}
                          onChange={e =>
                            updateMenuItem(index, 'category', e.target.value)
                          }
                          placeholder="e.g. Main Course, Dessert"
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 outline-none focus:border-[#F28C28]"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          Item Description *
                        </label>
                        <textarea
                          required
                          rows={2}
                          value={item.description}
                          onChange={e =>
                            updateMenuItem(index, 'description', e.target.value)
                          }
                          placeholder="Describe this menu item"
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 outline-none focus:border-[#F28C28]"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          Item Image URL (Optional)
                        </label>
                        <input
                          type="url"
                          value={item.image}
                          onChange={e =>
                            updateMenuItem(index, 'image', e.target.value)
                          }
                          placeholder="https://example.com/menu-image.jpg"
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 outline-none focus:border-[#F28C28]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Additional Information
                </label>
                <textarea
                  rows={3}
                  value={form.additionalInfo}
                  onChange={e =>
                    setForm({ ...form, additionalInfo: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#F28C28]"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#F28C28] px-7 py-3 font-semibold text-white hover:bg-[#DB7414] disabled:opacity-60"
              >
                {saving ? 'Updating...' : 'Update Package'}
              </button>
            </form>
          </section>
        )}

        <section className="mb-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-[#252525]">
                All Catering Packages
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Showing {filteredPackages.length} of {packages.length} packages
              </p>
            </div>

            <button
              onClick={() => void fetchPackages()}
              className="text-sm font-semibold text-[#F28C28] hover:underline"
            >
              Refresh Packages
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search package name or description..."
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#F28C28]"
            />

            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#F28C28]"
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#F28C28]"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-8">
          {filteredPackages.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 px-5 py-12 text-center">
              <div className="mb-3 text-4xl">📦</div>
              <h3 className="text-lg font-bold text-gray-800">
                No Packages Found
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Try changing your search or filters.
              </p>
              <button
                onClick={() => {
                  setSearch('');
                  setCategoryFilter('all');
                  setStatusFilter('all');
                }}
                className="mt-4 text-sm font-semibold text-[#F28C28] hover:underline"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredPackages.map(item => (
                <article
                  key={item._id}
                  className="overflow-hidden rounded-xl border border-gray-200"
                >
                  <div className="h-48 bg-gray-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.name}
                      className={`h-full w-full object-cover ${
                        item.isActive === false ? 'grayscale-[30%]' : ''
                      }`}
                    />
                  </div>

                  <div className="p-5">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-[#DB7414]">
                        {item.category}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          item.isActive !== false
                            ? 'bg-green-50 text-green-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {item.isActive !== false ? 'Active' : 'Archived'}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[#252525]">
                      {item.name}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                      {item.description}
                    </p>

                    <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm">
                      <span className="font-bold text-[#F28C28]">
                        ৳{item.pricePerPerson.toLocaleString('en-BD')} / person
                      </span>
                      <span className="text-gray-500">
                        Min {item.minGuests} guests
                      </span>
                    </div>

                    <div className="mt-4 border-t border-gray-100 pt-4">
                      <p className="mb-2 text-xs font-semibold text-gray-500">
                        MENU HIGHLIGHTS
                      </p>

                      <ul className="space-y-2">
                        {(item.menuItems || [])
                          .slice(0, 3)
                          .map((menu, index) => (
                            <li
                              key={`${item._id}-${index}`}
                              className="text-sm text-gray-600"
                            >
                              <span className="font-medium">
                                • {typeof menu === 'string' ? menu : menu.name}
                              </span>

                              {typeof menu !== 'string' && (
                                <span className="block pl-3 text-xs text-gray-500">
                                  {menu.category}
                                  {menu.description
                                    ? ` — ${menu.description}`
                                    : ''}
                                </span>
                              )}
                            </li>
                          ))}
                      </ul>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                      >
                        Edit
                      </button>

                      {item.isActive !== false ? (
                        <button
                          onClick={() => void handleArchive(item._id)}
                          className="flex-1 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                        >
                          Archive
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={() => void handleRestore(item._id)}
                            className="flex-1 rounded-lg border border-green-200 px-3 py-2 text-sm font-semibold text-green-700 hover:bg-green-50"
                          >
                            Restore
                          </button>

                          <button
                            onClick={() => void handlePermanentDelete(item._id)}
                            className="w-full rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                          >
                            Delete Permanently
                          </button>
                        </>
                      )}
                    </div>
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
