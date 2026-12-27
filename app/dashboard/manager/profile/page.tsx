'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';

type ManagerProfile = {
  personal: {
    id: string;
    name: string;
    email: string;
    image?: string;
    role?: string;
  };
  business: {
    businessName?: string;
    description?: string;
    contactNumber?: string;
    address?: string;
    businessImage?: string;
  };
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function ManagerProfilePage() {
  const [profile, setProfile] = useState<ManagerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [image, setImage] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [description, setDescription] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [address, setAddress] = useState('');
  const [businessImage, setBusinessImage] = useState('');

  const getToken = async () => {
    const result = await authClient.token();
    return result.data?.token;
  };

  const loadProfile = useCallback(async () => {
    try {
      const token = await getToken();

      if (!token) {
        toast.error('Please login to continue.');
        return;
      }

      const response = await fetch(`${API_URL}/api/manager/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load profile.');
      }

      const data: ManagerProfile = result.data;

      setProfile(data);
      setName(data.personal?.name || '');
      setImage(data.personal?.image || '');
      setBusinessName(data.business?.businessName || '');
      setDescription(data.business?.description || '');
      setContactNumber(data.business?.contactNumber || '');
      setAddress(data.business?.address || '');
      setBusinessImage(data.business?.businessImage || '');
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not load profile.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadProfile();
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [loadProfile]);

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim() || !businessName.trim()) {
      toast.error('Name and business name are required.');
      return;
    }

    try {
      setSaving(true);

      const token = await getToken();

      if (!token) {
        toast.error('Please login to continue.');
        return;
      }

      const response = await fetch(`${API_URL}/api/manager/profile`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          image,
          businessName,
          description,
          contactNumber,
          address,
          businessImage,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to update profile.');
      }

      toast.success('Profile updated successfully!');
      await loadProfile();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not update profile.',
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-gray-500">Loading your profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
        <h2 className="text-lg font-semibold text-gray-800">
          Profile unavailable
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Please check your login and try again.
        </p>
        <button
          onClick={loadProfile}
          className="mt-4 rounded-lg bg-[#F28C28] px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600"
        >
          Try Again
        </button>
      </div>
    );
  }

  const inputClass =
    'mt-2 w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#F28C28] focus:ring-2 focus:ring-orange-100';

  const labelClass = 'text-sm font-semibold text-gray-700';

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      <div>
        <p className="text-sm font-medium text-[#F28C28]">Manager Workspace</p>
        <h1 className="mt-1 text-2xl font-bold text-[#252525]">
          Profile Management
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Manage your personal information and catering business details.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-7">
          <div className="mb-6 border-b border-gray-100 pb-4">
            <h2 className="text-lg font-bold text-gray-800">
              Personal Information
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Update your manager account information.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="manager-name" className={labelClass}>
                Full Name *
              </label>
              <input
                id="manager-name"
                value={name}
                onChange={event => setName(event.target.value)}
                className={inputClass}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div>
              <label htmlFor="manager-email" className={labelClass}>
                Email Address
              </label>
              <input
                id="manager-email"
                value={profile.personal.email}
                className={`${inputClass} bg-gray-50`}
                readOnly
              />
              <p className="mt-1 text-xs text-gray-400">
                Email address cannot be changed here.
              </p>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="manager-image" className={labelClass}>
                Profile Image URL
              </label>
              <input
                id="manager-image"
                type="url"
                value={image}
                onChange={event => setImage(event.target.value)}
                className={inputClass}
                placeholder="https://example.com/profile.jpg"
              />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-7">
          <div className="mb-6 border-b border-gray-100 pb-4">
            <h2 className="text-lg font-bold text-gray-800">
              Business Information
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Keep your catering business information up to date.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="business-name" className={labelClass}>
                Business Name *
              </label>
              <input
                id="business-name"
                value={businessName}
                onChange={event => setBusinessName(event.target.value)}
                className={inputClass}
                placeholder="Enter your business name"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="business-description" className={labelClass}>
                Business Description
              </label>
              <textarea
                id="business-description"
                rows={4}
                value={description}
                onChange={event => setDescription(event.target.value)}
                className={inputClass}
                placeholder="Describe your catering business..."
              />
            </div>

            <div>
              <label htmlFor="contact-number" className={labelClass}>
                Contact Number
              </label>
              <input
                id="contact-number"
                type="tel"
                value={contactNumber}
                onChange={event => setContactNumber(event.target.value)}
                className={inputClass}
                placeholder="Enter contact number"
              />
            </div>

            <div>
              <label htmlFor="business-address" className={labelClass}>
                Business Address
              </label>
              <input
                id="business-address"
                value={address}
                onChange={event => setAddress(event.target.value)}
                className={inputClass}
                placeholder="Enter business address"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="business-image" className={labelClass}>
                Business Image URL
              </label>
              <input
                id="business-image"
                type="url"
                value={businessImage}
                onChange={event => setBusinessImage(event.target.value)}
                className={inputClass}
                placeholder="https://example.com/business.jpg"
              />
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-[#F28C28] px-7 py-3 text-sm font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {saving ? 'Saving Changes...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
