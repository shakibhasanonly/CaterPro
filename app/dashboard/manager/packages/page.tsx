'use client';

import { useCallback, useEffect, useState } from 'react';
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
  createdAt?: string;
}

interface MenuItemForm {
  name: string;
  description: string;
  category: string;
  image: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const emptyForm = {
  name: '',
  description: '',
  category: 'Wedding',
  image: '',
  pricePerPerson: '',
  minGuests: '',
  additionalInfo: '',
};

const emptyMenuItem: MenuItemForm = {
  name: '',
  description: '',
  category: '',
  image: '',
};

export default function ManagerPackagesPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [menuItems, setMenuItems] = useState<MenuItemForm[]>([]);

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
        throw new Error(result.message || 'Failed to load packages');
      }

      setPackages(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to load packages',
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

    const timer = window.setTimeout(() => {
      void fetchPackages();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPending, session, router, fetchPackages]);

  const resetForm = () => {
    setForm(emptyForm);
    setMenuItems([]);
    setEditingId(null);
    setShowForm(false);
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

    // Convert legacy string items into editable form rows.
    // Existing descriptions and categories are not invented.
    setMenuItems(
      item.menuItems.map(menu =>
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
      ),
    );

    setShowForm(true);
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
    setMenuItems(current => [...current, { ...emptyMenuItem }]);
  };

  const removeMenuItem = (index: number) => {
    setMenuItems(current => current.filter((_, i) => i !== index));
  };

  // CREATE / UPDATE PACKAGE
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setSaving(true);

      const price = Number(form.pricePerPerson);
      const minGuests = Number(form.minGuests);

      if (!form.name.trim()) {
        throw new Error('Please enter package name.');
      }

      if (!form.description.trim()) {
        throw new Error('Please enter package description.');
      }

      if (!form.image.trim()) {
        throw new Error('Please enter package image URL.');
      }

      if (!Number.isFinite(price) || price <= 0) {
        throw new Error('Please enter a valid price per person.');
      }

      if (!Number.isInteger(minGuests) || minGuests <= 0) {
        throw new Error('Minimum guests must be a positive whole number.');
      }

      if (menuItems.length === 0) {
        throw new Error('Please add at least one menu item.');
      }

      const normalizedMenuItems = menuItems.map((item, index) => {
        if (!item.name.trim()) {
          throw new Error(`Please enter the name of menu item ${index + 1}.`);
        }

        if (!item.description.trim()) {
          throw new Error(
            `Please enter the description of menu item ${index + 1}.`,
          );
        }

        if (!item.category.trim()) {
          throw new Error(
            `Please enter the category of menu item ${index + 1}.`,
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

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        image: form.image.trim(),
        pricePerPerson: price,
        minGuests,
        menuItems: normalizedMenuItems,
        additionalInfo: form.additionalInfo.trim(),
      };

      const url = editingId
        ? `${API_URL}/api/manager/packages/${editingId}`
        : `${API_URL}/api/manager/packages`;

      const response = await fetch(url, {
        method: editingId ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to save package');
      }

      toast.success(
        editingId
          ? 'Package updated successfully!'
          : 'Package created successfully!',
      );

      resetForm();
      await fetchPackages();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to save package',
      );
    } finally {
      setSaving(false);
    }
  };

  // ARCHIVE PACKAGE
  const handleArchive = async (id: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to archive this package?',
    );

    if (!confirmed) return;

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
        throw new Error(result.message || 'Failed to archive package');
      }

      toast.success('Package archived successfully!');
      await fetchPackages();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to archive package',
      );
    }
  };

  // RESTORE PACKAGE
  const handleRestore = async (id: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to restore this package?',
    );

    if (!confirmed) return;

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
        throw new Error(result.message || 'Failed to restore package');
      }

      toast.success('Package restored successfully!');
      await fetchPackages();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to restore package',
      );
    }
  };

  // PERMANENT DELETE
  const handlePermanentDelete = async (id: string) => {
    const confirmed = window.confirm(
      'Permanently delete this archived package? This action cannot be undone.',
    );

    if (!confirmed) return;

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
        throw new Error(result.message || 'Failed to delete package');
      }

      toast.success('Package permanently deleted!');
      await fetchPackages();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to delete package',
      );
    }
  };

  const renderMenuItem = (menu: SavedMenuItem) => {
    if (typeof menu === 'string') {
      return menu;
    }

    return menu.name;
  };

  const activePackages = packages.filter(item => item.isActive !== false);
  const archivedPackages = packages.filter(item => item.isActive === false);

  if (isPending || loading) {
    return (
      <main className="container-shell py-20 text-center">
        <p className="text-gray-500">Loading your catering packages...</p>
      </main>
    );
  }

  if (!session) return null;

  return (
    <main className="min-h-screen bg-[#FFF9F3]">
      <div className="container-shell py-8 md:py-12">
        {/* PAGE HEADER */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold text-[#F28C28]">
              MANAGER WORKSPACE
            </p>

            <h1 className="text-3xl font-bold text-[#252525]">
              Package Management
            </h1>

            <p className="mt-2 text-gray-600">
              Create and manage your catering service packages.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard/manager"
              className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Back to Dashboard
            </Link>

            <button
              onClick={() => {
                resetForm();
                setShowForm(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="rounded-lg bg-[#F28C28] px-5 py-3 text-sm font-semibold text-white hover:bg-[#DB7414]"
            >
              + Create Package
            </button>
          </div>
        </div>

        {/* CREATE / EDIT FORM */}
        {showForm && (
          <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-8">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#252525]">
                  {editingId ? 'Edit Package' : 'Create New Package'}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Enter your catering package information.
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

            <form onSubmit={handleSubmit} className="space-y-5">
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
                    placeholder="e.g. Premium Wedding Catering"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#F28C28]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Category *
                  </label>

                  <select
                    value={form.category}
                    onChange={e =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#F28C28]"
                  >
                    <option value="Wedding">Wedding</option>
                    <option value="Corporate">Corporate</option>
                    <option value="Birthday">Birthday</option>
                    <option value="Outdoor">Outdoor</option>
                    <option value="Family">Family</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Description *
                </label>

                <textarea
                  required
                  maxLength={2000}
                  rows={3}
                  value={form.description}
                  onChange={e =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe your catering package..."
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#F28C28]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Package Image URL *
                </label>

                <input
                  required
                  type="url"
                  value={form.image}
                  onChange={e => setForm({ ...form, image: e.target.value })}
                  placeholder="https://example.com/catering.jpg"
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
                    min="0"
                    step="0.01"
                    value={form.pricePerPerson}
                    onChange={e =>
                      setForm({
                        ...form,
                        pricePerPerson: e.target.value,
                      })
                    }
                    placeholder="e.g. 650"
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
                    placeholder="e.g. 50"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#F28C28]"
                  />
                </div>
              </div>

              {/* STRUCTURED MENU ITEMS */}
              <div className="rounded-xl border border-gray-200 p-4 md:p-5">
                <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="font-bold text-[#252525]">Menu Items *</h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Each menu item needs a name, description and category.
                      Image is optional.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={addMenuItem}
                    className="rounded-lg bg-[#FFF4E8] px-4 py-2 text-sm font-semibold text-[#DB7414] hover:bg-orange-100"
                  >
                    + Add Menu Item
                  </button>
                </div>

                {menuItems.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-gray-300 p-6 text-center">
                    <p className="text-sm text-gray-500">
                      No menu items added yet.
                    </p>
                    <button
                      type="button"
                      onClick={addMenuItem}
                      className="mt-3 text-sm font-semibold text-[#F28C28] hover:underline"
                    >
                      Add your first menu item
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {menuItems.map((item, index) => (
                      <div
                        key={index}
                        className="rounded-lg border border-gray-200 bg-[#FAFCFE] p-4"
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <h4 className="text-sm font-bold text-gray-800">
                            Menu Item {index + 1}
                          </h4>

                          <button
                            type="button"
                            onClick={() => removeMenuItem(index)}
                            className="rounded-md px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            Remove
                          </button>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          <div>
                            <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                              Name *
                            </label>
                            <input
                              required
                              value={item.name}
                              onChange={e =>
                                updateMenuItem(index, 'name', e.target.value)
                              }
                              placeholder="e.g. Chicken Roast"
                              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#F28C28]"
                            />
                          </div>

                          <div>
                            <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                              Category *
                            </label>
                            <input
                              required
                              value={item.category}
                              onChange={e =>
                                updateMenuItem(
                                  index,
                                  'category',
                                  e.target.value,
                                )
                              }
                              placeholder="e.g. Main Course"
                              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#F28C28]"
                            />
                          </div>

                          <div className="md:col-span-2">
                            <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                              Description *
                            </label>
                            <textarea
                              required
                              rows={2}
                              value={item.description}
                              onChange={e =>
                                updateMenuItem(
                                  index,
                                  'description',
                                  e.target.value,
                                )
                              }
                              placeholder="Describe this menu item..."
                              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#F28C28]"
                            />
                          </div>

                          <div className="md:col-span-2">
                            <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                              Image URL (Optional)
                            </label>
                            <input
                              type="url"
                              value={item.image}
                              onChange={e =>
                                updateMenuItem(index, 'image', e.target.value)
                              }
                              placeholder="https://example.com/menu-item.jpg"
                              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#F28C28]"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Additional Information
                </label>

                <textarea
                  rows={3}
                  value={form.additionalInfo}
                  onChange={e =>
                    setForm({
                      ...form,
                      additionalInfo: e.target.value,
                    })
                  }
                  placeholder="Optional package information..."
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#F28C28]"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#F28C28] px-7 py-3 font-semibold text-white hover:bg-[#DB7414] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Package'
                    : 'Create Package'}
              </button>
            </form>
          </section>
        )}

        {/* ACTIVE PACKAGES */}
        <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-8">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-[#252525]">
                Active Packages
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {activePackages.length} active package(s)
              </p>
            </div>

            <button
              onClick={() => void fetchPackages()}
              className="text-sm font-semibold text-[#F28C28] hover:underline"
            >
              Refresh List
            </button>
          </div>

          {activePackages.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 px-5 py-12 text-center">
              <div className="mb-3 text-4xl">📦</div>

              <h3 className="text-lg font-bold text-gray-800">
                No Active Packages
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Create a catering package to start receiving booking requests.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {activePackages.map(item => (
                <article
                  key={item._id}
                  className="overflow-hidden rounded-xl border border-gray-200"
                >
                  <div className="h-48 bg-gray-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="p-5">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-[#DB7414]">
                        {item.category}
                      </span>

                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                        Active
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[#252525]">
                      {item.name}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                      {item.description}
                    </p>

                    <div className="mt-4 flex justify-between gap-3 text-sm">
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
                        {item.menuItems.slice(0, 3).map((menu, index) => (
                          <li
                            key={`${item._id}-${index}`}
                            className="text-sm text-gray-600"
                          >
                            <span className="font-medium">
                              • {renderMenuItem(menu)}
                            </span>
                            {typeof menu !== 'string' && (
                              <p className="ml-3 mt-1 text-xs text-gray-500">
                                {menu.category} — {menu.description}
                              </p>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 flex gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => void handleArchive(item._id)}
                        className="flex-1 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                      >
                        Archive
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* ARCHIVED PACKAGES */}
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[#252525]">
              Archived Packages
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {archivedPackages.length} archived package(s). These packages are
              hidden from customers.
            </p>
          </div>

          {archivedPackages.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 px-5 py-12 text-center">
              <div className="mb-3 text-4xl">🗂️</div>

              <h3 className="text-lg font-bold text-gray-800">
                No Archived Packages
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Packages you archive will appear here.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {archivedPackages.map(item => (
                <article
                  key={item._id}
                  className="overflow-hidden rounded-xl border border-gray-200"
                >
                  <div className="h-48 bg-gray-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover grayscale-[30%]"
                    />
                  </div>

                  <div className="p-5">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-[#DB7414]">
                        {item.category}
                      </span>

                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                        Archived
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[#252525]">
                      {item.name}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                      {item.description}
                    </p>

                    <div className="mt-4 flex justify-between gap-3 text-sm">
                      <span className="font-bold text-[#F28C28]">
                        ৳{item.pricePerPerson.toLocaleString('en-BD')} / person
                      </span>

                      <span className="text-gray-500">
                        Min {item.minGuests} guests
                      </span>
                    </div>

                    <div className="mt-5 flex flex-col gap-2">
                      <button
                        onClick={() => void handleRestore(item._id)}
                        className="w-full rounded-lg border border-green-200 px-3 py-2 text-sm font-semibold text-green-700 hover:bg-green-50"
                      >
                        Restore Package
                      </button>

                      <button
                        onClick={() => void handlePermanentDelete(item._id)}
                        className="w-full rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                      >
                        Delete Permanently
                      </button>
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
