'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';

type Category = {
  _id: string;
  name: string;
  description: string;
  image?: string;
  icon?: string;
  createdAt?: string;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function AdminCategoriesPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState('');

  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState('');

  const [form, setForm] = useState({
    name: '',
    description: '',
    image: '',
    icon: '',
  });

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

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);

      const headers = await getHeaders();

      const response = await fetch(`${API_URL}/api/admin/categories`, {
        headers,
        cache: 'no-store',
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load categories.');
      }

      setCategories(Array.isArray(result.data) ? result.data : []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to load categories.',
      );
    } finally {
      setLoading(false);
    }
  }, [getHeaders]);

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
      void fetchCategories();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPending, session, fetchCategories]);

  const resetForm = () => {
    setForm({
      name: '',
      description: '',
      image: '',
      icon: '',
    });

    setEditingId('');
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.name.trim() || !form.description.trim()) {
      toast.error('Category name and description are required.');
      return;
    }

    try {
      setSaving(true);

      const headers = await getHeaders();

      const url = editingId
        ? `${API_URL}/api/admin/categories/${editingId}`
        : `${API_URL}/api/admin/categories`;

      const response = await fetch(url, {
        method: editingId ? 'PATCH' : 'POST',
        headers,
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description.trim(),
          image: form.image.trim(),
          icon: form.icon.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to save category.');
      }

      toast.success(
        editingId
          ? 'Category updated successfully.'
          : 'Category created successfully.',
      );

      resetForm();
      await fetchCategories();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to save category.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingId(category._id);

    setForm({
      name: category.name,
      description: category.description,
      image: category.image || '',
      icon: category.icon || '',
    });

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handleDelete = async (category: Category) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(category._id);

      const headers = await getHeaders();

      const response = await fetch(
        `${API_URL}/api/admin/categories/${category._id}`,
        {
          method: 'DELETE',
          headers,
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to delete category.');
      }

      toast.success('Category deleted successfully.');

      if (editingId === category._id) {
        resetForm();
      }

      await fetchCategories();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to delete category.',
      );
    } finally {
      setDeletingId('');
    }
  };

  const filteredCategories = categories.filter(category => {
    const query = search.toLowerCase().trim();

    return (
      category.name.toLowerCase().includes(query) ||
      category.description.toLowerCase().includes(query)
    );
  });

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
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-medium text-orange-600">
              Administration Panel
            </p>

            <h1 className="text-2xl font-bold text-[#252525] sm:text-3xl">
              Category Management
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Create, update and manage catering service categories.
            </p>
          </div>

          <Link
            href="/dashboard/admin"
            className="inline-flex w-fit items-center justify-center rounded-xl border border-[#EAEAEA] bg-white px-5 py-3 text-sm font-semibold text-[#252525] transition hover:bg-gray-50"
          >
            ← Back to Dashboard
          </Link>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#EAEAEA] bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Categories</p>
            <p className="mt-2 text-3xl font-bold text-[#252525]">
              {categories.length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAEAEA] bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Matching Categories</p>
            <p className="mt-2 text-3xl font-bold text-orange-600">
              {filteredCategories.length}
            </p>
          </div>
        </div>

        <section className="mb-8 rounded-2xl border border-[#EAEAEA] bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#252525]">
                {editingId ? 'Edit Category' : 'Add New Category'}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {editingId
                  ? 'Update the selected category information.'
                  : 'Enter the information to create a new category.'}
              </p>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label
                  htmlFor="category-name"
                  className="mb-2 block text-sm font-semibold text-[#252525]"
                >
                  Category Name *
                </label>

                <input
                  id="category-name"
                  type="text"
                  required
                  maxLength={80}
                  value={form.name}
                  onChange={event =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="e.g. Wedding Catering"
                  className="w-full rounded-xl border border-[#EAEAEA] px-4 py-3 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />
              </div>

              <div>
                <label
                  htmlFor="category-icon"
                  className="mb-2 block text-sm font-semibold text-[#252525]"
                >
                  Category Icon
                </label>

                <input
                  id="category-icon"
                  type="text"
                  maxLength={20}
                  value={form.icon}
                  onChange={event =>
                    setForm({ ...form, icon: event.target.value })
                  }
                  placeholder="e.g. 🎉"
                  className="w-full rounded-xl border border-[#EAEAEA] px-4 py-3 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="category-description"
                  className="mb-2 block text-sm font-semibold text-[#252525]"
                >
                  Description *
                </label>

                <textarea
                  id="category-description"
                  required
                  rows={3}
                  maxLength={500}
                  value={form.description}
                  onChange={event =>
                    setForm({ ...form, description: event.target.value })
                  }
                  placeholder="Describe this catering category..."
                  className="w-full resize-y rounded-xl border border-[#EAEAEA] px-4 py-3 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="category-image"
                  className="mb-2 block text-sm font-semibold text-[#252525]"
                >
                  Image URL
                </label>

                <input
                  id="category-image"
                  type="url"
                  value={form.image}
                  onChange={event =>
                    setForm({ ...form, image: event.target.value })
                  }
                  placeholder="https://example.com/category-image.jpg"
                  className="w-full rounded-xl border border-[#EAEAEA] px-4 py-3 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#F28C28] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#DB7414] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Category'
                    : 'Create Category'}
              </button>

              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                className="rounded-xl border border-[#EAEAEA] px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
              >
                Clear Form
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-[#EAEAEA] bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#252525]">
                All Categories
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Manage your catering categories.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="search"
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search categories..."
                className="min-w-0 rounded-xl border border-[#EAEAEA] px-4 py-2.5 text-sm outline-none focus:border-orange-400 sm:w-64"
              />

              <button
                type="button"
                onClick={() => void fetchCategories()}
                disabled={loading}
                className="rounded-xl border border-[#EAEAEA] px-4 py-2.5 text-sm font-semibold text-[#252525] transition hover:bg-gray-50 disabled:opacity-50"
              >
                Refresh
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-40 items-center justify-center">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="rounded-xl bg-[#FFF9F3] px-5 py-12 text-center">
              <p className="text-3xl">📂</p>
              <h3 className="mt-3 font-semibold text-[#252525]">
                No Categories Found
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Create a new category or change your search.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#EAEAEA] bg-[#FFF9F3]">
                    <th className="px-4 py-4 text-xs font-bold uppercase tracking-wide text-gray-500">
                      Category
                    </th>
                    <th className="px-4 py-4 text-xs font-bold uppercase tracking-wide text-gray-500">
                      Description
                    </th>
                    <th className="px-4 py-4 text-xs font-bold uppercase tracking-wide text-gray-500">
                      Created
                    </th>
                    <th className="px-4 py-4 text-right text-xs font-bold uppercase tracking-wide text-gray-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCategories.map(category => (
                    <tr
                      key={category._id}
                      className="border-b border-[#EAEAEA] last:border-0 hover:bg-orange-50/30"
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-xl">
                            {category.icon || '🍽️'}
                          </span>

                          <div>
                            <p className="font-semibold text-[#252525]">
                              {category.name}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="max-w-xs px-4 py-4 text-sm text-gray-600">
                        <p className="line-clamp-2">{category.description}</p>
                      </td>

                      <td className="px-4 py-4 text-sm text-gray-500">
                        {category.createdAt
                          ? new Date(category.createdAt).toLocaleDateString(
                              'en-BD',
                              {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              },
                            )
                          : '—'}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(category)}
                            className="rounded-lg border border-orange-200 px-3 py-2 text-xs font-semibold text-orange-700 transition hover:bg-orange-50"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleDelete(category)}
                            disabled={deletingId === category._id}
                            className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                          >
                            {deletingId === category._id
                              ? 'Deleting...'
                              : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
