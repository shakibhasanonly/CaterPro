'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

type CustomerProfile = {
  name: string;
  email: string;
  image: string;
  role: string;
  contactNumber: string;
};

const emptyProfile: CustomerProfile = {
  name: '',
  email: '',
  image: '',
  role: 'customer',
  contactNumber: '',
};

export default function CustomerProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [profile, setProfile] = useState<CustomerProfile>(emptyProfile);
  const [formData, setFormData] = useState<CustomerProfile>(emptyProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      setIsLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error('Authentication token not found. Please log in again.');
      }

      const response = await fetch(`${API_URL}/api/customer/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load profile');
      }

      const customer = {
        ...emptyProfile,
        ...result.data,
      } as CustomerProfile;

      setProfile(customer);
      setFormData(customer);
    } catch (error) {
      console.error('Customer profile loading error:', error);
      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to load customer profile',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isPending && !session) {
      router.replace('/login');
      return;
    }

    if (!isPending && session) {
      const timer = window.setTimeout(() => {
        void loadProfile();
      }, 0);

      return () => window.clearTimeout(timer);
    }
  }, [isPending, session, router, loadProfile]);

  const handleChange = (
    field: 'name' | 'image' | 'contactNumber',
    value: string,
  ) => {
    setFormData(previous => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleCancel = () => {
    setFormData(profile);
    setIsEditing(false);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Please enter your full name');
      return;
    }

    try {
      setIsSaving(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error('Authentication token not found');
      }

      const response = await fetch(`${API_URL}/api/customer/profile`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          image: formData.image.trim(),
          contactNumber: formData.contactNumber.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to update profile');
      }

      setProfile(formData);
      setIsEditing(false);

      toast.success('Profile updated successfully!');

      await loadProfile();
    } catch (error) {
      console.error('Customer profile update error:', error);

      toast.error(
        error instanceof Error ? error.message : 'Failed to update profile',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const userName = profile.name || session?.user?.name || 'Customer';
  const userEmail = profile.email || session?.user?.email || '';

  const initials = userName
    .split(' ')
    .filter(Boolean)
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (isPending || !session || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF9F3]">
        <p className="text-sm font-medium text-[#737373]">Loading profile...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#FFF9F3]">
      <div className="container-shell py-8 md:py-10">
        <div className="grid gap-6 lg:grid-cols-[250px_1fr]">
          <aside className="h-fit rounded-2xl border border-[#EAEAEA] bg-white p-5">
            <h2 className="mb-5 text-lg font-bold text-[#252525]">
              Customer Dashboard
            </h2>

            <nav className="grid grid-cols-2 gap-2 lg:grid-cols-1">
              <Link
                href="/dashboard/customer"
                className="rounded-lg px-4 py-3 text-sm font-medium text-[#737373] transition hover:bg-[#FFF4E8] hover:text-[#F28C28]"
              >
                Overview
              </Link>

              <Link
                href="/dashboard/customer/bookings"
                className="rounded-lg px-4 py-3 text-sm font-medium text-[#737373] transition hover:bg-[#FFF4E8] hover:text-[#F28C28]"
              >
                My Bookings
              </Link>

              <Link
                href="/dashboard/customer/payments"
                className="rounded-lg px-4 py-3 text-sm font-medium text-[#737373] transition hover:bg-[#FFF4E8] hover:text-[#F28C28]"
              >
                Payment History
              </Link>

              <Link
                href="/dashboard/customer/profile"
                className="rounded-lg bg-[#FFF4E8] px-4 py-3 text-sm font-semibold text-[#F28C28]"
              >
                My Profile
              </Link>
            </nav>
          </aside>

          <section className="min-w-0">
            <div className="mb-6">
              <p className="mb-1 text-sm font-medium text-[#F28C28]">
                Customer Dashboard
              </p>

              <h1 className="text-2xl font-bold text-[#252525] md:text-3xl">
                My Profile
              </h1>

              <p className="mt-2 text-sm text-[#737373]">
                View and manage your personal account information.
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white">
              <div className="bg-[#252525] px-6 py-8 md:px-8">
                <div className="flex flex-col items-center gap-4 sm:flex-row">
                  {profile.image ? (
                    <img
                      src={profile.image}
                      alt={userName}
                      className="h-20 w-20 shrink-0 rounded-full border-4 border-white/20 object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4 border-white/20 bg-[#F28C28] text-2xl font-bold text-white">
                      {initials}
                    </div>
                  )}

                  <div className="text-center sm:text-left">
                    <h2 className="text-xl font-bold text-white">{userName}</h2>

                    <p className="mt-1 text-sm text-white/70">{userEmail}</p>

                    <span className="mt-3 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
                      Customer Account
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6 md:p-8">
                <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="text-lg font-bold text-[#252525]">
                      Personal Information
                    </h3>

                    <p className="mt-1 text-sm text-[#737373]">
                      Update your personal account details.
                    </p>
                  </div>

                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="rounded-xl border border-[#F28C28] px-5 py-2.5 text-sm font-semibold text-[#F28C28] transition hover:bg-[#FFF4E8]"
                    >
                      Edit Profile
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <form onSubmit={handleSave} className="space-y-5">
                    <div>
                      <label
                        htmlFor="customer-name"
                        className="mb-2 block text-sm font-medium text-[#737373]"
                      >
                        Full Name *
                      </label>

                      <input
                        id="customer-name"
                        type="text"
                        required
                        value={formData.name}
                        onChange={event =>
                          handleChange('name', event.target.value)
                        }
                        placeholder="Enter your full name"
                        className="w-full rounded-xl border border-[#EAEAEA] px-4 py-3 text-sm outline-none transition focus:border-[#F28C28]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="customer-email"
                        className="mb-2 block text-sm font-medium text-[#737373]"
                      >
                        Email Address
                      </label>

                      <input
                        id="customer-email"
                        type="email"
                        value={userEmail}
                        readOnly
                        className="w-full cursor-not-allowed rounded-xl border border-[#EAEAEA] bg-[#F5F5F5] px-4 py-3 text-sm text-[#737373] outline-none"
                      />

                      <p className="mt-1 text-xs text-[#999999]">
                        Email address cannot be changed here.
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="customer-image"
                        className="mb-2 block text-sm font-medium text-[#737373]"
                      >
                        Profile Image URL
                      </label>

                      <input
                        id="customer-image"
                        type="url"
                        value={formData.image}
                        onChange={event =>
                          handleChange('image', event.target.value)
                        }
                        placeholder="https://example.com/profile.jpg"
                        className="w-full rounded-xl border border-[#EAEAEA] px-4 py-3 text-sm outline-none transition focus:border-[#F28C28]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="customer-contact"
                        className="mb-2 block text-sm font-medium text-[#737373]"
                      >
                        Contact Number
                      </label>

                      <input
                        id="customer-contact"
                        type="tel"
                        value={formData.contactNumber}
                        onChange={event =>
                          handleChange('contactNumber', event.target.value)
                        }
                        placeholder="Enter your contact number"
                        className="w-full rounded-xl border border-[#EAEAEA] px-4 py-3 text-sm outline-none transition focus:border-[#F28C28]"
                      />
                    </div>

                    <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                      <button
                        type="submit"
                        disabled={isSaving}
                        className="rounded-xl bg-[#F28C28] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#df7818] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isSaving ? 'Saving...' : 'Save Changes'}
                      </button>

                      <button
                        type="button"
                        onClick={handleCancel}
                        disabled={isSaving}
                        className="rounded-xl border border-[#EAEAEA] px-6 py-3 text-sm font-semibold text-[#737373] transition hover:bg-[#FAFAFA] disabled:opacity-60"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <p className="mb-2 text-sm font-medium text-[#737373]">
                        Full Name
                      </p>

                      <div className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] px-4 py-3 text-sm font-medium text-[#252525]">
                        {userName}
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 text-sm font-medium text-[#737373]">
                        Email Address
                      </p>

                      <div className="break-all rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] px-4 py-3 text-sm font-medium text-[#252525]">
                        {userEmail}
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 text-sm font-medium text-[#737373]">
                        Contact Number
                      </p>

                      <div className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] px-4 py-3 text-sm font-medium text-[#252525]">
                        {profile.contactNumber || 'Not provided'}
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 text-sm font-medium text-[#737373]">
                        Account Type
                      </p>

                      <div className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] px-4 py-3 text-sm font-medium capitalize text-[#252525]">
                        {profile.role}
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 text-sm font-medium text-[#737373]">
                        Account Status
                      </p>

                      <div className="flex items-center gap-2 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] px-4 py-3 text-sm font-medium text-[#252525]">
                        <span className="h-2 w-2 rounded-full bg-green-500" />
                        Active
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 text-sm font-medium text-[#737373]">
                        Profile Image
                      </p>

                      <div className="truncate rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] px-4 py-3 text-sm font-medium text-[#252525]">
                        {profile.image || 'Not provided'}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-[#EAEAEA] bg-white p-6">
              <h3 className="text-lg font-bold text-[#252525]">
                Account Actions
              </h3>

              <p className="mt-1 text-sm text-[#737373]">
                Manage your bookings and payment information.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <Link
                  href="/dashboard/customer/bookings"
                  className="rounded-xl border border-[#EAEAEA] px-4 py-4 text-sm font-semibold text-[#252525] transition hover:border-[#F28C28] hover:bg-[#FFF9F3]"
                >
                  View My Bookings →
                </Link>

                <Link
                  href="/dashboard/customer/payments"
                  className="rounded-xl border border-[#EAEAEA] px-4 py-4 text-sm font-semibold text-[#252525] transition hover:border-[#F28C28] hover:bg-[#FFF9F3]"
                >
                  View Payment History →
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
